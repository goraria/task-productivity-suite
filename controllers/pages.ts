import { listQuerySchema } from "@/schemas/productivity"
import {
  rawCreatePage as createPageServices,
  rawDeletePage as deletePageServices,
  rawGetPage as getPageServices,
  rawListPages as listPagesServices,
  rawUpdatePage as updatePageServices,
} from "@/models/page"
import { resolveActor } from "@/utils/controller"
import type { Event } from "@/modules/utils/interface"
export async function actListPages(context: Event) {
  try {
    return context.json(
      await listPagesServices(
        await resolveActor(context),
        listQuerySchema.parse(context.req.query())
      ),
      200
    )
  } catch (error) {
    throw error
  }
}
export async function actGetPage(context: Event) {
  try {
    return context.json(
      {
        data: await getPageServices(
          await resolveActor(context),
          context.req.param()
        ),
      },
      200
    )
  } catch (error) {
    throw error
  }
}
export async function actCreatePage(context: Event) {
  try {
    return context.json(
      {
        data: await createPageServices(
          await resolveActor(context),
          await context.req.json()
        ),
      },
      201
    )
  } catch (error) {
    throw error
  }
}
export async function actUpdatePage(context: Event) {
  try {
    return context.json(
      {
        data: await updatePageServices(
          await resolveActor(context),
          context.req.param(),
          await context.req.json()
        ),
      },
      200
    )
  } catch (error) {
    throw error
  }
}
export async function actDeletePage(context: Event) {
  try {
    return context.json(
      {
        data: await deletePageServices(
          await resolveActor(context),
          context.req.param()
        ),
      },
      200
    )
  } catch (error) {
    throw error
  }
}
