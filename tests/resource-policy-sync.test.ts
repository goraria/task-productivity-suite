import { rawDispatchResourcePolicy, rawResourcePolicyGrants } from "@/models/resource-policy-outbox"
import type { Query } from "drizzle-orm"
import { drizzle } from "drizzle-orm/postgres-js"
import { beforeEach, expect, it, vi } from "vitest"
const fixture = vi.hoisted(() => ({
  execute: vi.fn(),
  transaction: vi.fn(),
  caller: vi.fn(),
  token: vi.fn(),
  origin: "https://resource.example.test",
  grants: [] as { pageId: string; subject: string; comment: boolean }[],
  database: undefined as ReturnType<typeof drizzle.mock> | undefined,
}))
vi.mock("@/database", () => ({
  getDatabase: () => fixture.database,
}))
vi.mock("@/services/platform-service", () => ({
  resolvePlatformOrigin: async () => fixture.origin || undefined,
}))
vi.mock("@gorth-com/structure/utils/requester", () => ({ requester: fixture.caller }))
vi.mock("@/services/platform-client", () => ({
  rawGetBackendAccessToken: fixture.token,
}))
beforeEach(() => {
  vi.resetAllMocks()
  fixture.token.mockResolvedValue("native-machine-token")
  fixture.origin = "https://resource.example.test"
  fixture.grants = [
    {
      pageId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      subject: "central-subject",
      comment: true,
    },
  ]
  fixture.execute.mockResolvedValue([{ id: "task" }])
  fixture.database = drizzle.mock()
  const database = fixture.database
  vi.spyOn(database._.session, "prepareQuery").mockImplementation((query) =>
    ({ execute: () => fixture.execute(query) }) as ReturnType<typeof database._.session.prepareQuery>)
  fixture.transaction.mockImplementation(
    async (operation) => {
      const transaction = drizzle.mock()
      vi.spyOn(transaction._.session, "prepareQuery").mockImplementation((query) =>
        ({ execute: async () => query.sql.includes("extract(epoch")
          ? [{ epoch: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", revision: 5n, issuedAt: String(Date.now()) }]
          : fixture.grants }) as ReturnType<typeof transaction._.session.prepareQuery>)
      return await operation(transaction)
    }
  )
  vi.spyOn(database, "transaction").mockImplementation(fixture.transaction)
  fixture.caller.mockResolvedValue({ status: 200, data: { accepted: true } })
})
it("captures one consistent snapshot, uses OAuth and ACKs only after delivery", async () => {
  expect(await rawDispatchResourcePolicy()).toEqual({
    dispatched: true,
    revision: "5",
  })
  expect(fixture.transaction).toHaveBeenCalledWith(expect.any(Function), {
    isolationLevel: "repeatable read",
    accessMode: "read only",
  })
  const input = fixture.caller.mock.calls[0]![0]
  expect(input.url.href).toBe(
    "https://resource.example.test/resource/policy/task/snapshot"
  )
  const event = JSON.parse(input.body)
  expect(event).toMatchObject({
    source: "task",
    type: "snapshot",
    revision: "5",
    grants: fixture.grants,
  })
  expect(event.expiresAt - event.issuedAt).toBe(120_000)
  expect(input.headers.Authorization).toBe("Bearer native-machine-token")
  expect(fixture.token).toHaveBeenCalledWith("resource", fixture.origin)
  expect(input.redirect).toBe("error")
  const claim = fixture.execute.mock.calls[0]![0] as Query
  const ack = fixture.execute.mock.calls[1]![0] as Query
  expect(claim.sql).toContain('"dispatch_until" <= clock_timestamp()')
  expect(ack.sql).toContain('greatest("resource_policy_outbox"."delivered_revision"')
  const lease = claim.params.find((param) => typeof param === "string" && /^[\da-f-]{36}$/i.test(param))
  expect(lease).toBeTypeOf("string")
  expect(ack.params).toContain(lease)
})
it("coalesces concurrent workers with a durable DB lease", async () => {
  fixture.execute.mockResolvedValueOnce([])
  expect(await rawDispatchResourcePolicy()).toEqual({
    dispatched: false,
    busy: true,
  })
  expect(fixture.caller).not.toHaveBeenCalled()
  expect(fixture.transaction).not.toHaveBeenCalled()
})
it("keeps changes pending on failed/lost delivery and successfully retries with a fresh snapshot", async () => {
  fixture.caller.mockRejectedValueOnce(
    new Error("Private provider diagnostic")
  )
  await expect(rawDispatchResourcePolicy()).rejects.toMatchObject({
    code: "policy_delivery_failed",
  })
  const failed = fixture.execute.mock.calls[1]![0] as Query
  expect(failed.sql).not.toContain("delivered_revision")
  expect(failed.sql).toMatch(/"last_error" = \$\d+/)
  expect(failed.params).toContain("policy_delivery_failed")
  await expect(rawDispatchResourcePolicy()).resolves.toMatchObject({
    dispatched: true,
  })
  expect(fixture.caller).toHaveBeenCalledTimes(2)
})
it("sends empty snapshots to remove every prior grant", async () => {
  fixture.grants = []
  await rawDispatchResourcePolicy()
  expect(JSON.parse(fixture.caller.mock.calls[0]![0].body).grants).toEqual([])
})

it("reports missing/uninitialized outbox instead of a misleading busy worker", async () => {
  fixture.execute.mockResolvedValueOnce([]).mockResolvedValueOnce([])
  await expect(rawDispatchResourcePolicy()).rejects.toMatchObject({
    code: "policy_outbox_unavailable",
  })
  expect(fixture.caller).not.toHaveBeenCalled()
})
it("never silently truncates a snapshot at the capacity limit", async () => {
  fixture.grants = Array.from({ length: 20_001 }, () => fixture.grants[0]!)
  await expect(rawDispatchResourcePolicy()).rejects.toMatchObject({
    code: "policy_delivery_failed",
  })
  expect(fixture.caller).not.toHaveBeenCalled()
})
it("requires a fixed trusted Resource origin before requesting a native grant", async () => {
  fixture.origin = ""
  await expect(rawDispatchResourcePolicy()).rejects.toMatchObject({
    code: "policy_dispatch_not_configured",
  })
  fixture.origin = "http://untrusted.example.test"
  await expect(rawDispatchResourcePolicy()).rejects.toMatchObject({
    code: "invalid_policy_destination",
  })
  expect(fixture.execute).not.toHaveBeenCalled()
  expect(fixture.token).not.toHaveBeenCalled()
})
it("does not ACK if OAuth issuance fails", async () => {
  fixture.token.mockRejectedValue(new Error("private issuer diagnostic"))
  await expect(rawDispatchResourcePolicy()).rejects.toMatchObject({
    code: "policy_delivery_failed",
  })
  expect(fixture.caller).not.toHaveBeenCalled()
})
it("selects effective grants from Task ACLs, with status/archive checks and SSO-sub binding", () => {
  const { sql: query, params } = rawResourcePolicyGrants(drizzle.mock()).toSQL()
  for (const fragment of [
    '"user"."external_user_id"',
    '"page"."is_archived" =',
    '"user"."deleted_at" is null',
    '"user"."ban_expires"',
    '"policy_workspace"."owner_id" = "user"."id"',
    '"policy_member"."status" =',
    '"policy_member"."role" in (\'owner\',\'admin\')',
    '"policy_member"."role" = \'member\'',
    "with recursive policy_ancestors",
    '"policy_page"."id" = "page"."id"',
    '"policy_grant"."subject_type" =',
    '"level" when \'full_access\' then 4 when \'edit\' then 3 when \'comment\' then 2',
  ])
    expect(query).toContain(fragment)
  expect(params).toEqual(expect.arrayContaining(["active", "user", false]))
})
