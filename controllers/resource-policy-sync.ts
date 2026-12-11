import { rawDispatchResourcePolicy as dispatchResourcePolicyServices } from "@/models/resource-policy-outbox"
import type { Event } from "@/modules/utils/interface"

export async function actDispatchResourcePolicy(context: Event) {
  return context.json(await dispatchResourcePolicyServices(), 200)
}
