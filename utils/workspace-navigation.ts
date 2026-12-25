import {
  CalendarDays,
  Columns3,
  ListChecks,
  ReceiptText,
} from "@gorth-com/primitive/cores/lucide"

export const workspaceTools = [
  { href: "/calendar", title: "Calendar", icon: CalendarDays },
  { href: "/kanban", title: "Kanban", icon: Columns3 },
  { href: "/tasks", title: "Tasks", icon: ListChecks },
  { href: "/invoice", title: "Invoice", icon: ReceiptText },
] as const
