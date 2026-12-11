import { rawDispatchTaskEvents as dispatchTaskEventsServices } from "@/models/task-event-outbox"
import type { Event } from "@/modules/utils/interface"
export async function actDispatchTaskEvents(context: Event) {
  return context.json(await dispatchTaskEventsServices(), 200)
}
