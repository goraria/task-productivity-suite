import { formatApiPath as formatApiPathForDomains } from "@gorth-com/structure/utils/formatter"

const invoiceCurrency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

export function formatInvoiceCurrency(value: number) {
  return invoiceCurrency.format(Number.isFinite(value) ? value : 0)
}

export function getInitials(value: string, limit = 2) {
  return value
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, limit)
    .map((part) => part[0])
    .join("")
    .toUpperCase()
}

export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

export function formatRelativeDate(value: string | Date) {
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return "Unknown"

  const elapsed = Date.now() - date.getTime()
  const minute = 60_000
  const hour = minute * 60
  const day = hour * 24

  if (elapsed < minute) return "Just now"
  if (elapsed < hour) return `${Math.floor(elapsed / minute)}m ago`
  if (elapsed < day) return `${Math.floor(elapsed / hour)}h ago`
  if (elapsed < day * 7) return `${Math.floor(elapsed / day)}d ago`

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year:
      date.getFullYear() === new Date().getFullYear() ? undefined : "numeric",
  }).format(date)
}

export function formatResourceComment(
  comment: import("@/utils/interface").ResourceCommentRecord,
  page: { id: string; workspaceId: string },
  authorId?: string
) {
  return {
    id: comment.id,
    workspaceId: page.workspaceId,
    pageId: page.id,
    blockId: null,
    parentCommentId: comment.parentId ?? null,
    authorId: authorId ?? comment.author.id,
    content: comment.content,
    resolvedAt: null,
    editedAt: comment.editedAt ?? null,
    createdAt: comment.createdAt,
    updatedAt: comment.updatedAt,
  }
}
export function formatResourceFavorite(
  save: import("@/utils/interface").ResourceSaveRecord["save"],
  page: { id: string; workspaceId: string },
  userId: string
) {
  const position = save.metadata?.position
  return {
    workspaceId: page.workspaceId,
    userId,
    pageId: page.id,
    position:
      typeof position === "number" && Number.isSafeInteger(position)
        ? position
        : 0,
    createdAt: save.createdAt,
  }
}

const internalApiDomains = new Set(["task", "health"])

const externalApiDomains = new Set([
  "billing",
  "discovery",
  "insight",
  "media",
  "notification",
  "payment",
  "resource",
])

// Canonicalize dynamic same-origin query and mutation paths.
export function formatApiPath(path: string) {
  return formatApiPathForDomains(path, internalApiDomains, externalApiDomains)
}
