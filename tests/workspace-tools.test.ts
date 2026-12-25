import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { expect, it, vi } from "vitest"
import { LayoutProvider } from "@gorth-com/primitive/providers/layout"
import { ProgressProvider } from "@gorth-com/primitive/cores/progress/react"
import Calendar from "@/app/(main)/calendar/page"
import Kanban from "@/app/(main)/kanban/page"
import Tasks from "@/app/(main)/tasks/page"
import Invoice from "@/app/(main)/invoice/page"
import { workspaceTools } from "@/utils/workspace-navigation"

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/kanban",
  useRouter: () => ({ push: vi.fn() }),
}))

it.each([
  ["/calendar", Calendar, "Add event"],
  ["/kanban", Kanban, "Ideas"],
  ["/tasks", Tasks, "Welcome back!"],
  ["/invoice", Invoice, "Create New Invoice"],
] as const)("renders the workspace entry %s", (href, Page, text) => {
  expect(workspaceTools.filter((item) => item.href === href)).toHaveLength(1)
  const html = renderToStaticMarkup(
    createElement(ProgressProvider, null, createElement(LayoutProvider, null, createElement(Page))),
  )
  expect(html).toContain(text)
})
