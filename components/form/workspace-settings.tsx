"use client"

import { useId, useState } from "react"
import { useForm } from "@gorth-com/primitive/cores/tanstack/form"
import { Button } from "@gorth-com/primitive/custom/button"
import { Checkbox } from "@gorth-com/primitive/default/checkbox"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@gorth-com/primitive/default/card"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from "@gorth-com/primitive/default/field"
import { Input } from "@gorth-com/primitive/default/input"
import { TaskTextField } from "@/components/form/task-fields"
import type { Workspace } from "@/lib/productivity"
import { useUpdateWorkspaceMutation } from "@/queries/productivity"
import { workspaceGeneralFormSchema } from "@/schemas/workspace-form"

export function WorkspaceSettingsForm({
  workspace,
  canManage,
}: {
  workspace: Workspace
  canManage: boolean
}) {
  const id = useId()
  const [update, state] = useUpdateWorkspaceMutation()
  const [error, setError] = useState("")
  const form = useForm({
    defaultValues: {
      name: workspace.name,
      icon: workspace.icon ?? "",
      allowGuests: Boolean(workspace.settings.allowGuests),
    },
    validators: { onSubmit: workspaceGeneralFormSchema },
    onSubmit: async ({ value }) => {
      if (!canManage) return
      setError("")
      try {
        const settings = workspaceGeneralFormSchema.parse(value)
        await update({
          id: workspace.id,
          body: {
            name: settings.name,
            icon: settings.icon || null,
            settings: {
              ...workspace.settings,
              allowGuests: settings.allowGuests,
            },
          },
        }).unwrap()
      } catch (cause) {
        setError(
          cause instanceof Error ? cause.message : "Unable to update settings"
        )
      }
    },
  })

  return (
    <form
      className="flex min-w-0 flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      <Card>
        <CardHeader>
          <CardTitle>General</CardTitle>
          <CardDescription>
            Identity shown throughout this workspace.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            {(
              [
                { name: "name", label: "Name" },
                { name: "icon", label: "Icon" },
              ] as const
            ).map(({ name, label }) => (
              <form.Field key={name} name={name}>
                {(field) => (
                  <TaskTextField
                    id={id + name}
                    name={field.name}
                    label={label}
                    value={field.state.value}
                    errors={field.state.meta.errors}
                    disabled={!canManage}
                    onBlur={field.handleBlur}
                    onChange={(event) => field.handleChange(event.target.value)}
                  />
                )}
              </form.Field>
            ))}
            <Field>
              <FieldLabel htmlFor={id + "slug"}>Slug</FieldLabel>
              <Input id={id + "slug"} value={workspace.slug} readOnly />
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Security</CardTitle>
          <CardDescription>
            Control guest access to workspace content.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form.Field name="allowGuests">
            {(field) => (
              <FieldLabel htmlFor={id + field.name}>
                <Field orientation="horizontal" data-disabled={!canManage}>
                  <Checkbox
                    id={id + field.name}
                    name={field.name}
                    disabled={!canManage}
                    checked={field.state.value}
                    onCheckedChange={(checked) =>
                      field.handleChange(checked === true)
                    }
                    onBlur={field.handleBlur}
                  />
                  <FieldContent>
                    <FieldTitle>Allow guest invitations</FieldTitle>
                    <FieldDescription>
                      Guests can view workspace-shared pages. Restricted pages
                      require an explicit grant.
                    </FieldDescription>
                  </FieldContent>
                </Field>
              </FieldLabel>
            )}
          </form.Field>
        </CardContent>
      </Card>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <form.Subscribe selector={(state) => state.isSubmitting}>
        {(submitting) => (
          <Button
            className="self-start"
            type="submit"
            disabled={!canManage || submitting || state.isLoading}
          >
            Save changes
          </Button>
        )}
      </form.Subscribe>
    </form>
  )
}
