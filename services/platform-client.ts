import { CrudError } from "@/database/crud"
import { workerGrantSchema } from "@/schemas/platform"
import {
  appUrl,
  authUrl,
  isProduction,
  oauthClientId,
  oauthClientSecret,
} from "@/utils/environment"
import { requester } from "@gorth-com/structure/utils/requester"
import { clientCredentialsTokenRequest } from "better-auth/oauth2"
import "server-only"
import { resolvePlatformOrigin } from "@/services/platform-service"

const registry = {
  resource: "resource",
  notification: "notification",
  discovery: "discovery",
  media: "media",
  insight: "insight",
} as const
export type BackendDomain = keyof typeof registry | "task"
const scopes: Record<BackendDomain, string> = {
  task: "task:dispatch",
  resource: "task:resource:policy",
  notification: "task:notification:publish",
  discovery: "task:discovery:write",
  media: "task:media:delegate",
  insight: "task:insight:publish",
}
const tokens = new Map<string, { token: string; expires: number }>()
const tokenRequests = new Map<string, Promise<string>>()
export function rawTrustedPlatformOrigin(raw: string) {
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    throw new CrudError(
      503,
      "platform_not_configured",
      "Platform service is not configured"
    )
  }
  if (
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    url.pathname !== "/" ||
    (url.protocol !== "https:" &&
      (isProduction ||
        url.protocol !== "http:" ||
        !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)))
  )
    throw new CrudError(
      503,
      "invalid_platform_origin",
      "Invalid platform origin"
    )
  return url.origin
}
export async function rawGetBackendAccessToken(domain: BackendDomain, serviceOrigin?: string) {
  const resource = rawTrustedPlatformOrigin(
    domain === "task" ? appUrl : serviceOrigin ?? await resolvePlatformOrigin(registry[domain]) ?? ""
  )
  if (!oauthClientId || !oauthClientSecret)
    throw new CrudError(
      503,
      "worker_not_configured",
      "Backend OAuth client is not configured"
    )
  const key = domain + ":" + resource
  const cached = tokens.get(key)
  if (cached && cached.expires > Date.now() + 30000) return cached.token
  const existing = tokenRequests.get(key)
  if (existing) return existing
  const request = requestWorkerToken(domain, resource)
  tokenRequests.set(key, request)
  try {
    return await request
  } finally {
    tokenRequests.delete(key)
  }
}
async function requestWorkerToken(domain: BackendDomain, resource: string) {
  const endpoint = new URL("/auth/oauth2/token", rawTrustedPlatformOrigin(authUrl))
    .href
  try {
    const request = await clientCredentialsTokenRequest({
      options: {
        clientId: oauthClientId,
        clientSecret: oauthClientSecret,
      },
      tokenEndpoint: endpoint,
      tokenEndpointAuth: { method: "client_secret_basic" },
      scope: scopes[domain],
      resource,
    })
    const response = await requester({
      url: endpoint,
      method: "POST",
      body: request.body,
      headers: request.headers,
      timeout: 10000,
      redirect: "error",
      cache: "no-store",
    })
    const result = workerGrantSchema.parse(response.data)
    tokens.set(domain + ":" + resource, {
      token: result.access_token,
      expires: Date.now() + result.expires_in * 1000,
    })
    return result.access_token
  } catch {
    throw new CrudError(503, "worker_token_failed", "Worker grant failed")
  }
}
export async function rawPlatformRequest<T>(
  domain: keyof typeof registry,
  path: string,
  method: "GET" | "POST" | "DELETE",
  body?: unknown,
  accessToken?: string
) {
  const url = new URL(rawTrustedPlatformOrigin(await resolvePlatformOrigin(registry[domain]) ?? ""))
  if (
    !path.startsWith(`/${domain}/`) ||
    path.startsWith("//") ||
    path.includes("?")
  )
    throw new CrudError(400, "invalid_platform_path", "Invalid platform path")
  url.pathname = path
  if (!url.pathname.startsWith(`/${domain}/`))
    throw new CrudError(400, "invalid_platform_path", "Invalid platform path")
  const response = await requester<T>({
    url,
    method,
    body,
    headers: {
      Authorization: `Bearer ${accessToken ?? (await rawGetBackendAccessToken(domain, url.origin))}`,
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    cache: "no-store",
    redirect: "error",
    timeout: accessToken ? 15000 : 5000,
    acceptStatus: () => true,
  })
  if (response.status === 401 && !accessToken) tokens.delete(domain + ":" + url.origin)
  if (response.status < 200 || response.status >= 300)
    throw new CrudError(
      response.status >= 500 ? 503 : response.status,
      "platform_request_failed",
      "Platform service rejected the request"
    )
  return response.data
}
