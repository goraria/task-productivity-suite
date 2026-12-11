import { listQuerySchema } from "@/schemas/productivity"
import {
  rawCreateDatabaseView as createDatabaseViewServices,
  rawDeleteDatabaseView as deleteDatabaseViewServices,
  rawGetDatabaseView as getDatabaseViewServices,
  rawListDatabaseViews as listDatabaseViewsServices,
  rawUpdateDatabaseView as updateDatabaseViewServices,
} from "@/models/database-view"
import { resolveActor } from "@/utils/controller"
import type { Event } from "@/modules/utils/interface"
export async function actListDatabaseViews(context: Event) {
  try {
    return context.json(
      await listDatabaseViewsServices(
        await resolveActor(context),
        listQuerySchema.parse(context.req.query())
      ),
      200
    )
  } catch (error) {
    throw error
  }
}
export async function actGetDatabaseView(context: Event) {
  try {
    return context.json(
      {
        data: await getDatabaseViewServices(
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
export async function actCreateDatabaseView(context: Event) {
  try {
    return context.json(
      {
        data: await createDatabaseViewServices(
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
export async function actUpdateDatabaseView(context: Event) {
  try {
    return context.json(
      {
        data: await updateDatabaseViewServices(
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
export async function actDeleteDatabaseView(context: Event) {
  try {
    return context.json(
      {
        data: await deleteDatabaseViewServices(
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
