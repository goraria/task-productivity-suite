"use client"

import { useId } from "react"
import { useForm } from "@gorth-com/primitive/cores/tanstack/form"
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
  workspaceInvitationSchema,
  workspaceTransferSchema,
} from "@/schemas/workspace-membership"

export function InviteMemberForm({
  onInvite,
}: {
  onInvite: (value: {
    email: string
    role: "member" | "guest"
  }) => Promise<boolean>
}) {
  const id = useId()
  const form = useForm({
    defaultValues: { email: "", role: "member" } as {
      email: string
      role?: "member" | "guest"
    },
    validators: { onSubmit: workspaceInvitationSchema },
    onSubmit: async ({ value, formApi }) => {
      if (await onInvite(workspaceInvitationSchema.parse(value)))
        formApi.setFieldValue("email", "")
    },
  })
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      <FieldGroup>
        <div className="flex flex-wrap items-end gap-2">
          <form.Field name="email">
            {(field) => {
              const invalid =
                field.state.meta.isTouched && !field.state.meta.isValid
              return (
                <Field data-invalid={invalid}>
                  <FieldLabel htmlFor={id + "-email"}>Invite email</FieldLabel>
                  <Input
                    id={id + "-email"}
                    name={field.name}
                    value={field.state.value}
                    type="email"
                    required
                    onBlur={field.handleBlur}
                    onChange={(event) => field.handleChange(event.target.value)}
                    aria-invalid={invalid}
                  />
                  {invalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              )
            }}
          </form.Field>
          <form.Field name="role">
            {(field) => (
              <Field>
                <FieldLabel htmlFor={id + "-role"}>Member role</FieldLabel>
                <NativeSelect
                  id={id + "-role"}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) =>
                    field.handleChange(
                      event.target.value === "guest" ? "guest" : "member"
                    )
                  }
                >
                  <option value="member">Member</option>
                  <option value="guest">Guest</option>
                </NativeSelect>
              </Field>
            )}
          </form.Field>
          <form.Subscribe selector={(state) => state.isSubmitting}>
            {(pending) => (
              <Button type="submit" disabled={pending}>
                Invite
              </Button>
            )}
          </form.Subscribe>
        </div>
      </FieldGroup>
    </form>
  )
}

export function TransferOwnershipForm({
  members,
  onTransfer,
}: {
  members: { id: string; name: string }[]
  onTransfer: (ownerId: string) => Promise<void>
}) {
  const id = useId()
  const form = useForm({
    defaultValues: { ownerId: "" },
    validators: { onSubmit: workspaceTransferSchema },
    onSubmit: async ({ value }) => {
      await onTransfer(value.ownerId)
    },
  })
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      <FieldGroup>
        <div className="flex flex-wrap items-end gap-2">
          <form.Field name="ownerId">
            {(field) => {
              const invalid =
                field.state.meta.isTouched && !field.state.meta.isValid
              return (
                <Field data-invalid={invalid}>
                  <FieldLabel htmlFor={id}>New workspace owner</FieldLabel>
                  <NativeSelect
                    id={id}
                    name={field.name}
                    value={field.state.value}
                    required
                    aria-invalid={invalid}
                    onBlur={field.handleBlur}
                    onChange={(event) => field.handleChange(event.target.value)}
                  >
                    <option value="">Transfer ownership to…</option>
                    {members.map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.name}
                      </option>
                    ))}
                  </NativeSelect>
                  {invalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              )
            }}
          </form.Field>
          <form.Subscribe
            selector={(state) =>
              [state.values.ownerId, state.isSubmitting] as const
            }
          >
            {([ownerId, pending]) => (
              <Button
                type="submit"
                variant="destructive"
                disabled={!ownerId || pending}
              >
                Transfer ownership
              </Button>
            )}
          </form.Subscribe>
        </div>
      </FieldGroup>
    </form>
  )
}
