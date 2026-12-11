"use client"
import { useAuth } from "@/hooks/use-auth"
import { createQuery, defineQuery } from "@/utils/fetcher"
const buckets = createQuery(
  defineQuery<
    { id: string; name: string; allowedTypes: string[] }[],
    { subject?: string }
  >({
    queryKey: (input) => ["media", "bucket", input.subject],
    query: { url: "/external/media/bucket", method: "GET" },
    queryOptions: (input) => ({ enabled: Boolean(input.subject) }),
  })
)
export function useAttachmentBuckets() {
  return buckets({ subject: useAuth().account?.id })
}
