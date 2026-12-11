import { z } from "@gorth-com/structure/cores/zod"

export const databasePropertyTypes = [
  "title",
  "text",
  "number",
  "select",
  "multi_select",
  "status",
  "date",
  "person",
  "checkbox",
  "url",
  "email",
  "phone",
  "file",
  "relation",
  "rollup",
  "formula",
  "created_time",
  "created_by",
  "last_edited_time",
  "last_edited_by",
] as const

export const formulaOperations = [
  "add",
  "subtract",
  "multiply",
  "divide",
] as const
export const rollupOperations = [
  "count",
  "sum",
  "average",
  "minimum",
  "maximum",
] as const

export const databasePropertyFormSchema = z
  .object({
    name: z.string().trim().min(1).max(255),
    type: z.enum(databasePropertyTypes),
    options: z.string(),
    reference: z.string(),
    target: z.string(),
    operation: z.string(),
    constant: z.string(),
  })
  .superRefine((value, context) => {
    if (
      ["select", "multi_select", "status"].includes(value.type) &&
      !value.options.split(",").some((item) => item.trim())
    ) {
      context.addIssue({
        code: "custom",
        path: ["options"],
        message: "Add at least one option.",
      })
    }
    if (
      (value.type === "formula" || value.type === "rollup") &&
      !z.uuid().safeParse(value.reference).success
    ) {
      context.addIssue({
        code: "custom",
        path: ["reference"],
        message: "Choose a source property.",
      })
    }
    if (
      value.type === "formula" &&
      !z.coerce.number().finite().safeParse(value.constant).success
    ) {
      context.addIssue({
        code: "custom",
        path: ["constant"],
        message: "Enter a valid number.",
      })
    }
    if (value.type === "rollup" && !z.uuid().safeParse(value.target).success) {
      context.addIssue({
        code: "custom",
        path: ["target"],
        message: "Choose a target property.",
      })
    }
  })
