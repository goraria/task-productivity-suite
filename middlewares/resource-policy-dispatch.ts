import type { MiddlewareHandler } from "hono"
import { verifyBackendRequest } from "@/lib/backend-oauth"
import type { Binding } from "@/modules/utils/interface"
export function requireResourcePolicyDispatcher(): MiddlewareHandler<Binding> {
  return async (context, next) => {
    await verifyBackendRequest(context.req.raw, "task:dispatch")
    await next()
  }
}
