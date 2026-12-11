import { z } from "@gorth-com/structure/cores/zod"

export const resourcePolicySnapshotSchema = z
  .object({
    schemaVersion: z.literal(1),
    source: z.literal("task"),
    type: z.literal("snapshot"),
    epoch: z.uuid(),
    revision: z
      .string()
      .regex(/^[1-9][0-9]{0,18}$/)
      .refine((value) => BigInt(value) <= 9223372036854775807n),
    snapshotId: z.uuid(),
    issuedAt: z.number().int().nonnegative(),
    expiresAt: z.number().int().positive(),
    grants: z
      .array(
        z
          .object({
            pageId: z.uuid(),
            subject: z.string().min(1).max(255),
            comment: z.boolean(),
          })
          .strict()
      )
      .max(20_000),
  })
  .strict()
