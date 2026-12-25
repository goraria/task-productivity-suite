import { TasksPage } from "@/features/tasks"

export const metadata = { title: "Tasks" }

export default function Page() {
  return (
    <div className="container mx-auto min-w-0 p-6">
      <TasksPage />
    </div>
  )
}
