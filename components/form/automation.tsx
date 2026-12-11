"use client"

import { useId } from "react"
import { useForm, useStore } from "@gorth-com/primitive/cores/tanstack/form"
import { Button } from "@gorth-com/primitive/custom/button"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@gorth-com/primitive/default/field"
import { Input } from "@gorth-com/primitive/default/input"
import { NativeSelect } from "@gorth-com/primitive/default/native-select"
import {
  automationFormSchema,
  automationSchema,
  type Automation,
} from "@/schemas/automation"
import { getAutomationChoices } from "@/utils/renderer"

export function AutomationForm({
  members,
  disabled,
  onAdd,
}: {
  members: { id: string; name: string }[]
  disabled: boolean
  onAdd: (rule: Automation) => Promise<boolean>
}) {
  const id = useId()
  const form = useForm({
    defaultValues: {
      name: "",
      event: "issue.created",
      from: "backlog",
      action: "set_status",
      target: "todo",
    },
    validators: { onSubmit: automationFormSchema },
    onSubmit: async ({ value, formApi }) => {
      const rule = automationSchema.parse({
        id: crypto.randomUUID(),
        name: value.name,
        event: value.event,
        enabled: true,
        whenStatus: value.from,
        action:
          value.action === "set_status"
            ? { kind: value.action, status: value.target }
            : { kind: value.action, userId: value.target },
      })
      if (await onAdd(rule)) formApi.setFieldValue("name", "")
    },
  })
  const action = useStore(form.store, (state) => state.values.action)
  const choices = getAutomationChoices(action, members)

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      <FieldGroup>
        <div className="flex flex-wrap items-end gap-2">
          <form.Field name="name">
            {(field) => {
              const invalid =
                field.state.meta.isTouched && !field.state.meta.isValid
              return (
                <Field data-invalid={invalid}>
                  <FieldLabel htmlFor={id + "-name"}>
                    Automation name
                  </FieldLabel>
                  <Input
                    id={id + "-name"}
                    name={field.name}
                    value={field.state.value}
                    required
                    maxLength={160}
                    onBlur={field.handleBlur}
                    onChange={(event) => field.handleChange(event.target.value)}
                    aria-invalid={invalid}
                  />
                  {invalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              )
            }}
          </form.Field>
          {choices.map(({ name, label, items }) => (
            <form.Field key={name} name={name}>
              {(field) => {
                const invalid =
                  field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={invalid}>
                    <FieldLabel htmlFor={id + name}>{label}</FieldLabel>
                    <NativeSelect
                      id={id + name}
                      name={field.name}
                      value={field.state.value}
                      aria-invalid={invalid}
                      onBlur={field.handleBlur}
                      onChange={(event) => {
                        const value = event.target.value
                        field.handleChange(value)
                        if (name === "action")
                          form.setFieldValue(
                            "target",
                            value === "set_status" ? "todo" : ""
                          )
                      }}
                    >
                      {items.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                    </NativeSelect>
                    {invalid && <FieldError errors={field.state.meta.errors} />}
                  </Field>
                )
              }}
            </form.Field>
          ))}
          <form.Subscribe selector={(state) => state.isSubmitting}>
            {(submitting) => (
              <Button type="submit" disabled={disabled || submitting}>
                Add automation
              </Button>
            )}
          </form.Subscribe>
        </div>
      </FieldGroup>
    </form>
  )
}
