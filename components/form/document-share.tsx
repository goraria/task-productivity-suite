"use client"

import { useId } from "react"
import { useForm } from "@gorth-com/primitive/cores/tanstack/form"
import { Button } from "@gorth-com/primitive/custom/button"
import { FieldGroup } from "@gorth-com/primitive/default/field"
import { TaskSelectField } from "@/components/form/task-fields"
import type { PermissionLevel } from "@/lib/productivity"
import { documentShareFormSchema } from "@/schemas/productivity"

export function DocumentShareForm({
  members,
  disabled,
  onGrant,
}: {
  members: readonly { id: string; name: string }[]
  disabled: boolean
  onGrant: (value: {
    subjectId: string
    level: PermissionLevel
  }) => Promise<void>
}) {
  const id = useId()
  const form = useForm({
    defaultValues: {
      subjectId: "",
      level: documentShareFormSchema.shape.level.enum.view as PermissionLevel,
    },
    validators: { onSubmit: documentShareFormSchema },
    onSubmit: ({ value }) => (disabled ? undefined : onGrant(value)),
  })

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      <FieldGroup>
        <form.Field name="subjectId">
          {(field) => (
            <TaskSelectField
              id={id + field.name}
              name={field.name}
              label="Share with member"
              placeholder="Choose member"
              disabled={disabled}
              value={field.state.value}
              items={members.map((member) => ({
                value: member.id,
                label: member.name,
              }))}
              errors={field.state.meta.errors}
              onBlur={field.handleBlur}
              onChange={field.handleChange}
            />
          )}
        </form.Field>
        <form.Field name="level">
          {(field) => (
            <TaskSelectField
              id={id + field.name}
              name={field.name}
              label="Access level"
              disabled={disabled}
              value={field.state.value}
              items={documentShareFormSchema.shape.level.options.map(
                (value) => ({ value, label: value })
              )}
              errors={field.state.meta.errors}
              onBlur={field.handleBlur}
              onChange={field.handleChange}
            />
          )}
        </form.Field>
        <form.Subscribe
          selector={(state) =>
            [state.values.subjectId, state.isSubmitting] as const
          }
        >
          {([subjectId, submitting]) => (
            <Button
              className="self-start"
              type="submit"
              disabled={disabled || submitting || !subjectId}
            >
              Grant access
            </Button>
          )}
        </form.Subscribe>
      </FieldGroup>
    </form>
  )
}
