import { listQuerySchema } from "@/schemas/productivity"
import {
  rawCreateDatabase as createDatabaseServices,
  rawDeleteDatabase as deleteDatabaseServices,
  rawGetDatabase as getDatabaseServices,
  rawListDatabases as listDatabasesServices,
  rawUpdateDatabase as updateDatabaseServices,
} from "@/models/database"
import { resolveActor } from "@/utils/controller"
import type { Event } from "@/modules/utils/interface"
export async function actListDatabases(context: Event) {
  try {
    return context.json(
      await listDatabasesServices(
        await resolveActor(context),
        listQuerySchema.parse(context.req.query())
      ),
      200
    )
  } catch (error) {
    throw error
  }
}
export async function actGetDatabase(context: Event) {
  try {
    return context.json(
      {
        data: await getDatabaseServices(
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
export async function actCreateDatabase(context: Event) {
  try {
    return context.json(
      {
        data: await createDatabaseServices(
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
export async function actUpdateDatabase(context: Event) {
  try {
    return context.json(
      {
        data: await updateDatabaseServices(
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
export async function actDeleteDatabase(context: Event) {
  try {
    return context.json(
      {
        data: await deleteDatabaseServices(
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
