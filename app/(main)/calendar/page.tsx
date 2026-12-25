import { CalendarPage } from "@/features/calendar"

export const metadata = { title: "Calendar" }

export default function Page() {
  return (
    <div className="container mx-auto min-w-0 p-6 flex h-full min-h-[32rem] flex-col">
      <CalendarPage />
    </div>
  )
}
