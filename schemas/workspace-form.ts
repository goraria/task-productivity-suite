import { z } from "@gorth-com/structure/cores/zod"

export const workspaceGeneralFormSchema = z.object({
  name: z.string().trim().min(1).max(255),
  icon: z.string().trim().max(255),
  allowGuests: z.boolean(),
})
