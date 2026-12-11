import "server-only"
import { randomUUID } from "node:crypto"
import { and, eq, inArray, isNull, lte, or, sql } from "drizzle-orm"
import { getDatabase } from "@/database"
import { pageLevel, pageScope } from "@/database/authorization"
import { pagesTable, userTable } from "@/database/schema"
import { CrudError } from "@/database/crud"
import { resourcePolicyOutboxTable } from "@/database/resource-policy"
import { resourcePolicySnapshotSchema } from "@/schemas/resource-policy-sync"
import { resolvePlatformOrigin } from "@/services/platform-service"
import { rawGetBackendAccessToken } from "@/services/platform-client"
import { requester } from "@gorth-com/structure/utils/requester"

// Recompute authoritative effective grants. Task's existing read policy requires
// workspace access BEFORE a user-specific comment grant; do not broaden shares.
export function rawResourcePolicyGrants(database: Pick<ReturnType<typeof getDatabase>, "select">) {
  const actor = { userId: sql`${userTable.id}`, isAdmin: false }
  const privileged = inArray(userTable.role, ["admin", "master"])
  return database.select({
    pageId: pagesTable.id, subject: userTable.externalUserId,
    comment: sql<boolean>`(${privileged} or ${pageLevel(pagesTable.id, actor)} >= 2)`,
  }).from(pagesTable).crossJoin(userTable).where(and(
    eq(pagesTable.isArchived, false), eq(userTable.status, "active"), eq(userTable.ssoStatus, "active"),
    isNull(userTable.deletedAt), or(isNull(userTable.bannedAt), lte(userTable.banExpires, sql`transaction_timestamp()`)),
    or(privileged, pageScope(pagesTable.id, actor)),
  )).orderBy(pagesTable.id, userTable.externalUserId).limit(20001)
}

export async function rawDispatchResourcePolicy() {
  const resourceOrigin = await resolvePlatformOrigin("resource")
  if (!resourceOrigin)
    throw new CrudError(
      503,
      "policy_dispatch_not_configured",
      "Policy dispatcher is not configured"
    )
  let endpoint: URL
  try {
    const origin = new URL(resourceOrigin)
    if (
      origin.username ||
      origin.password ||
      origin.search ||
      origin.hash ||
      origin.pathname !== "/" ||
      (origin.protocol !== "https:" &&
        !(
          origin.protocol === "http:" &&
          ["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname)
        ))
    )
      throw new Error()
    endpoint = new URL("/resource/policy/task/snapshot", origin)
  } catch {
    throw new CrudError(
      503,
      "invalid_policy_destination",
      "Invalid policy destination"
    )
  }
  const database = getDatabase()
  const token = randomUUID()
  // The durable lease fences concurrent/serverless workers, including late ACKs.
  let claimed: { id: string }[]
  try {
    claimed = await database.update(resourcePolicyOutboxTable).set({
      dispatchToken: token, dispatchUntil: sql`clock_timestamp()+interval '30 seconds'`,
      attempts: sql`${resourcePolicyOutboxTable.attempts}+1`,
    }).where(and(eq(resourcePolicyOutboxTable.id, "task"), or(
      isNull(resourcePolicyOutboxTable.dispatchUntil), lte(resourcePolicyOutboxTable.dispatchUntil, sql`clock_timestamp()`),
    ))).returning({ id: resourcePolicyOutboxTable.id })
  } catch {
    throw new CrudError(
      503,
      "policy_outbox_unavailable",
      "Policy outbox is unavailable"
    )
  }
  if (!claimed.length) {
    const available = await database.select({ id: resourcePolicyOutboxTable.id })
      .from(resourcePolicyOutboxTable).where(eq(resourcePolicyOutboxTable.id, "task"))
    if (!available.length)
      throw new CrudError(
        503,
        "policy_outbox_unavailable",
        "Policy outbox has not been initialized"
      )
    return { dispatched: false, busy: true }
  }
  try {
    const event = await database.transaction(
      async (transaction) => {
        const [head] = await transaction
          .select({ epoch: resourcePolicyOutboxTable.epoch, revision: resourcePolicyOutboxTable.revision,
            issuedAt: sql<string>`(extract(epoch from transaction_timestamp())*1000)::bigint::text`,
          })
          .from(resourcePolicyOutboxTable)
        if (!head) throw new Error("missing_outbox")
        const issuedAt = Number(head.issuedAt)
        const grants = await rawResourcePolicyGrants(transaction)
        return resourcePolicySnapshotSchema.parse({
          schemaVersion: 1,
          source: "task",
          type: "snapshot",
          epoch: head.epoch,
          revision: head.revision.toString(),
          snapshotId: randomUUID(),
          issuedAt,
          expiresAt: issuedAt + 120_000,
          grants: Array.from(grants),
        })
      },
      { isolationLevel: "repeatable read", accessMode: "read only" }
    )
    const body = JSON.stringify(event)
    if (Buffer.byteLength(body) > 1_500_000)
      throw new Error("snapshot_capacity_exceeded")
    const response = await requester<{ accepted?: boolean }>({
      url: endpoint,
      method: "POST",
      body,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${await rawGetBackendAccessToken("resource", endpoint.origin)}`,
      },
      cache: "no-store",
      redirect: "error",
      timeout: 10_000,
      acceptStatus: () => true,
    })
    if (response.status !== 200 || response.data.accepted !== true)
      throw new Error("snapshot_delivery_failed")
    const acknowledged = await database.update(resourcePolicyOutboxTable).set({
      deliveredRevision: sql`greatest(${resourcePolicyOutboxTable.deliveredRevision},${event.revision}::bigint)`,
      deliveredAt: sql`clock_timestamp()`, dispatchToken: null, dispatchUntil: null, lastError: null,
    }).where(and(eq(resourcePolicyOutboxTable.id, "task"), eq(resourcePolicyOutboxTable.dispatchToken, token)))
      .returning({ id: resourcePolicyOutboxTable.id })
    if (!acknowledged.length) return { dispatched: false, lostLease: true }
    return { dispatched: true, revision: event.revision }
  } catch {
    // Never store tokens, response bodies, destination URL or secret in errors.
    await database.update(resourcePolicyOutboxTable).set({
      dispatchToken: null, dispatchUntil: null, lastError: "policy_delivery_failed",
    }).where(and(eq(resourcePolicyOutboxTable.id, "task"), eq(resourcePolicyOutboxTable.dispatchToken, token)))
    throw new CrudError(
      503,
      "policy_delivery_failed",
      "Policy synchronization failed"
    )
  }
}
