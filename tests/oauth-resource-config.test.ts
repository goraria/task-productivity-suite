import { getAuthConfig } from "@/lib/auth/config"
import { readFileSync } from "node:fs"
import { beforeEach, expect, it, vi } from "vitest"

const fixture = vi.hoisted(() => ({ values: {} as Record<string, string> }))
vi.mock("@/utils/environment", () => fixture.values)

beforeEach(() => {
  const sample = Object.fromEntries(
    readFileSync(new URL("../.env.example", import.meta.url), "utf8")
      .split("\n")
      .filter((line) => /^[A-Z_]+=/.test(line))
      .map((line) => [
        line.slice(0, line.indexOf("=")),
        line.slice(line.indexOf("=") + 1),
      ])
  )
  Object.assign(fixture.values, {
    appUrl: sample.NEXT_PUBLIC_APP_URL,
    authUrl: sample.NEXT_PUBLIC_AUTH_URL,
    oauthClientId: sample.NEXT_OAUTH_CLIENT_ID,
    oauthClientSecret: "fixture-confidential-secret",
    oauthCookiePrefix: sample.NEXT_OAUTH_COOKIE_PREFIX,
    sessionSecret: "fixture-session-secret-at-least-32-characters",
  })
})
it("uses the existing auth logic with its own audience", () => {
  const config = getAuthConfig()
  expect(config.issuer).toBe("https://gorth-auth.vercel.app/auth")
  expect(config.redirectUri).toBe("http://localhost:3034/auth/callback/gorth")
  expect(config.clientId).toBe(fixture.values.oauthClientId)
  expect(config.origin).toBe("http://localhost:3034")
})
