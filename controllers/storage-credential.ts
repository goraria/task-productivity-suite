import { storageCredentialRequestSchema } from "@/schemas/storage-credential"
import { rawGetStorageCredential as getStorageCredentialServices } from "@/services/storage-credential"
import type { Event } from "@/modules/utils/interface"
export async function actGetStorageCredential(context: Event) {
  context.header("Cache-Control", "private, no-store")
  context.header("Pragma", "no-cache")
  const input = storageCredentialRequestSchema.parse(await context.req.json())
  return context.json(getStorageCredentialServices(input.bucketName), 200)
}
