import { z } from "@gorth-com/structure/cores/zod"
import type { Event } from "@/modules/utils/interface"
import { resolveActor } from "@/utils/controller"
import { rawDocumentPresence as documentPresenceServices } from "@/models/document-presence"
export async function actDocumentPresence(context: Event) {
  return context.json(
    {
      data: await documentPresenceServices(
        await resolveActor(context),
        z.uuid().parse(context.req.param("id"))
      ),
    },
    200
  )
}
