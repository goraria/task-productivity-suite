import { getDatabase } from "@/database"
import { CrudError } from "@/database/crud"
import { and, eq, isNotNull, isNull, or, sql, type SQL } from "drizzle-orm"
import { alias, QueryBuilder, type AnyPgColumn } from "drizzle-orm/pg-core"
import { databasesTable, pagesTable, permissionsTable, workspaceMembersTable, workspacesTable } from "@/database/schema"

interface PolicyActor {
  userId: string | SQL
  isAdmin: boolean
}

export type AccessAction = "view" | "comment" | "edit" | "manage"
const requiredLevel = { view: 1, comment: 2, edit: 3, manage: 4 } as const

// One policy for list, detail, writes and Resource snapshots. A suspended member
// cannot regain access through a stale grant. Restricted documents require explicit grants even after the last grant is revoked; every restricted ancestor must permit access as well.
export function workspaceLevel(
  workspace: SQL | AnyPgColumn,
  actor: PolicyActor
): SQL {
  if (actor.isAdmin) return sql`4`
  const w = alias(workspacesTable, "policy_workspace")
  const m = alias(workspaceMembersTable, "policy_member")
  const user = sql`${actor.userId}::uuid`
  const level = new QueryBuilder().select({ level: sql<number>`case when ${w.ownerId} = ${user} then 4
    when ${m.role} in ('owner','admin') then 4 when ${m.role} = 'member' then 3 else 1 end` })
    .from(w).leftJoin(m, and(eq(m.workspaceId, w.id), eq(m.userId, user), eq(m.status, "active")))
    .where(and(eq(w.id, workspace), or(eq(w.ownerId, user), isNotNull(m.userId))))
  return sql`coalesce((${level}), 0)`
}

function permissionLevel(
  page: SQL | AnyPgColumn | null,
  database: SQL | AnyPgColumn | null,
  workspace: SQL | AnyPgColumn,
  actor: PolicyActor,
  published: SQL | AnyPgColumn = sql`false`
) {
  const g = alias(permissionsTable, "policy_grant")
  const target = page
    ? eq(g.pageId, page)
    : and(eq(g.databaseId, sql`${database}`), isNull(g.pageId))
  const level = new QueryBuilder().select({ level: sql<number>`max(case when ${g.subjectType} = 'public' then 1
    else case ${g.level} when 'full_access' then 4 when 'edit' then 3 when 'comment' then 2 else 1 end end)` })
    .from(g).where(and(target, or(
      and(eq(g.subjectType, "user"), eq(g.subjectId, sql`${actor.userId}::uuid`)),
      and(eq(g.subjectType, "workspace"), eq(g.subjectId, workspace)),
      and(eq(g.subjectType, "public"), sql`${published}`),
    )))
  return sql`coalesce((${level}),0)`
}

export function databaseLevel(id: SQL | AnyPgColumn, actor: PolicyActor): SQL {
  if (actor.isAdmin) return sql`4`
  const d = alias(databasesTable, "policy_database")
  const base = workspaceLevel(d.workspaceId, actor)
  const grants = permissionLevel(null, d.id, d.workspaceId, actor)
  const level = new QueryBuilder().select({ level: sql<number>`case when ${base} = 0 then 0
    when ${base} = 4 or ${d.createdById} = ${actor.userId}::uuid then 4
    when ${d.isArchived} then 0 when ${d.accessMode} = 'restricted' then ${grants}
    else greatest(${base},${grants}) end` }).from(d).where(eq(d.id, id))
  return sql`coalesce((${level}),0)`
}

export function pageLevel(id: SQL | AnyPgColumn, actor: PolicyActor): SQL {
  if (actor.isAdmin) return sql`4`
  const query = new QueryBuilder()
  const page = alias(pagesTable, "policy_page")
  const fields = {
    id: page.id, workspaceId: page.workspaceId, parentPageId: page.parentPageId,
    databaseId: page.databaseId, createdById: page.createdById, isPublished: page.isPublished,
    isArchived: page.isArchived, accessMode: page.accessMode,
  }
  const anchor = query.select({ ...fields, path: sql<string[]>`array[${page.id}]`.as("path") })
    .from(page).where(eq(page.id, id))
  const ancestors = query.$with("policy_ancestors").as(anchor)
  const traversal = anchor.unionAll(
    query.select({ ...fields, path: sql<string[]>`${ancestors.path} || ${page.id}`.as("path") })
      .from(page).innerJoin(ancestors, eq(page.id, ancestors.parentPageId))
      .where(sql`not ${page.id} = any(${ancestors.path})`),
  )
  const base = workspaceLevel(ancestors.workspaceId, actor)
  const grants = permissionLevel(ancestors.id, null, ancestors.workspaceId, actor, ancestors.isPublished)
  const level = query.select({ level: sql<number>`min(case when ${base} = 0 then 0 when ${base} = 4 then 4
    when ${ancestors.isArchived} and ${ancestors.createdById} <> ${actor.userId}::uuid then 0
    else least(case when ${ancestors.createdById} = ${actor.userId}::uuid then 4
      when ${ancestors.accessMode} = 'restricted' then ${grants} else greatest(${base},${grants}) end,
      case when ${ancestors.databaseId} is null then 4 else ${databaseLevel(ancestors.databaseId, actor)} end)
    end)` }).from(ancestors)
  return sql`coalesce((with recursive policy_ancestors as (${traversal}) ${level}),0)`
}

export function pageScope(
  id: SQL | AnyPgColumn,
  actor: PolicyActor,
  action: AccessAction = "view"
) {
  return sql`${pageLevel(id, actor)} >= ${requiredLevel[action]}`
}
export function databaseScope(
  id: SQL | AnyPgColumn,
  actor: PolicyActor,
  action: AccessAction = "view"
) {
  return sql`${databaseLevel(id, actor)} >= ${requiredLevel[action]}`
}

export async function getAccessLevel(
  kind: "workspace" | "page" | "database",
  id: string,
  actor: PolicyActor
) {
  const level =
    kind === "page"
      ? pageLevel(sql`${id}::uuid`, actor)
      : kind === "database"
        ? databaseLevel(sql`${id}::uuid`, actor)
        : workspaceLevel(sql`${id}::uuid`, actor)
  const [result] = await getDatabase().select({ level })
    .from(sql`(values (1)) as policy_scope(value)`)
  return Number(result?.level ?? 0)
}
export async function assertAccess(
  kind: "workspace" | "page" | "database",
  id: string | null,
  actor: PolicyActor,
  action: AccessAction = "view"
) {
  if (!id)
    throw new CrudError(400, "missing_target", "An access target is required")
  if ((await getAccessLevel(kind, id, actor)) < requiredLevel[action])
    throw new CrudError(403, "access_forbidden", `${action} access is required`)
}
