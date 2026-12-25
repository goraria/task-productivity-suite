"use client"

import { DateRangePickerInput } from "@/components/shared/date-picker"
import {
  Field,
  FieldLabel,
  FieldError,
} from "@gorth-com/primitive/custom/field"
import { useId } from "react"
import { useForm, useStore } from "@gorth-com/primitive/cores/tanstack/form"
import { Button } from "@gorth-com/primitive/custom/button"
import type { z } from "@gorth-com/structure/cores/zod"
import { TaskTextField, TaskSelectField } from "@/components/form/task-fields"
import type { Issue } from "@/queries/work-management"
import {
  dependencyFormSchema,
  issueFormSchema,
  sprintFormSchema,
} from "@/schemas/work-management"

export function IssueForm({
  members,
  pending,
  onCreate,
}: {
  members: readonly { id: string; name: string }[]
  pending: boolean
  onCreate: (value: z.output<typeof issueFormSchema>) => Promise<boolean>
}) {
  const id = useId()
  const form = useForm({
    defaultValues: {
      title: "",
      kind: issueFormSchema.shape.kind.enum.task as z.input<
        typeof issueFormSchema
      >["kind"],
      priority: issueFormSchema.shape.priority.enum.medium as z.input<
        typeof issueFormSchema
      >["priority"],
      assigneeId: "",
    },
    validators: { onSubmit: issueFormSchema },
    onSubmit: async ({ value }) => {
      if (await onCreate(issueFormSchema.parse(value)))
        form.setFieldValue("title", "")
    },
  })
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      <div className="grid items-end gap-4 md:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_1fr_auto]">
        <form.Field name="title">
          {(field) => (
            <TaskTextField
              id={id + field.name}
              name={field.name}
              label="Issue title"
              placeholder="What needs to be done?"
              value={field.state.value}
              errors={field.state.meta.errors}
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)}
            />
          )}
        </form.Field>
        <form.Field name="kind">
          {(field) => (
            <TaskSelectField
              id={id + field.name}
              name={field.name}
              label="Issue type"
              value={field.state.value}
              items={issueFormSchema.shape.kind.options.map((value) => ({
                value,
                label: value,
              }))}
              errors={field.state.meta.errors}
              onBlur={field.handleBlur}
              onChange={field.handleChange}
            />
          )}
        </form.Field>
        <form.Field name="priority">
          {(field) => (
            <TaskSelectField
              id={id + field.name}
              name={field.name}
              label="Priority"
              value={field.state.value}
              items={issueFormSchema.shape.priority.options.map((value) => ({
                value,
                label: value,
              }))}
              errors={field.state.meta.errors}
              onBlur={field.handleBlur}
              onChange={field.handleChange}
            />
          )}
        </form.Field>
        <form.Field name="assigneeId">
          {(field) => (
            <TaskSelectField
              id={id + field.name}
              name={field.name}
              label="Assignee"
              value={field.state.value || "unassigned"}
              items={[
                { value: "unassigned", label: "Unassigned" },
                ...members.map((member) => ({
                  value: member.id,
                  label: member.name,
                })),
              ]}
              errors={field.state.meta.errors}
              onBlur={field.handleBlur}
              onChange={(value) =>
                field.handleChange(value === "unassigned" ? "" : value)
              }
            />
          )}
        </form.Field>
        <form.Subscribe
          selector={(state) =>
            [state.values.title, state.isSubmitting] as const
          }
        >
          {([title, submitting]) => (
            <Button
              type="submit"
              disabled={!title.trim() || pending || submitting}
            >
              Create issue
            </Button>
          )}
        </form.Subscribe>
      </div>
    </form>
  )
}

export function SprintForm({
  onCreate,
}: {
  onCreate: (value: z.output<typeof sprintFormSchema>) => Promise<boolean>
}) {
  const id = useId()
  const form = useForm({
    defaultValues: { name: "", startsAt: "", endsAt: "" },
    validators: { onSubmit: sprintFormSchema },
    onSubmit: async ({ value }) => {
      if (await onCreate(sprintFormSchema.parse(value)))
        form.setFieldValue("name", "")
    },
  })
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      <div className="grid items-end gap-4 md:grid-cols-[1fr_1fr_auto]">
        <form.Field name="name">
          {(field) => (
            <TaskTextField
              id={id + field.name}
              name={field.name}
              label="Sprint name"
              value={field.state.value}
              errors={field.state.meta.errors}
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)}
            />
          )}
        </form.Field>
        <form.Field name="startsAt">
          {(start) => (
            <form.Field name="endsAt">
              {(end) => {
                const errors = [start, end].flatMap(({ state: { meta } }) =>
                  meta.isBlurred || meta.errorMap.onSubmit !== undefined
                    ? meta.errors
                    : [],
                )
                return (
                  <Field data-invalid={!!errors.length}>
                    <FieldLabel htmlFor={id + "-dates"}>
                      Sprint start – Sprint end
                    </FieldLabel>
                    <DateRangePickerInput
                      id={id + "-dates"}
                      from={start.state.value}
                      to={end.state.value}
                      invalid={!!errors.length}
                      onValueChange={(from, to) => {
                        start.handleChange(from)
                        end.handleChange(to)
                      }}
                      onBlur={() => {
                        start.handleBlur()
                        end.handleBlur()
                      }}
                    />
                    {errors.length ? <FieldError errors={errors} /> : null}
                  </Field>
                )
              }}
            </form.Field>
          )}
        </form.Field>
        <form.Subscribe selector={(state) => state.isSubmitting}>
          {(submitting) => (
            <Button type="submit" disabled={submitting}>
              Create sprint
            </Button>
          )}
        </form.Subscribe>
      </div>
    </form>
  )
}

export function DependencyForm({
  issues,
  selectedIssue,
  onSelectIssue,
  onAdd,
}: {
  issues: readonly Pick<Issue, "pageId" | "number" | "title">[]
  selectedIssue: string
  onSelectIssue: (id: string) => void
  onAdd: (value: z.output<typeof dependencyFormSchema>) => Promise<boolean>
}) {
  const id = useId()
  const form = useForm({
    defaultValues: { issueId: selectedIssue, dependsOnId: "" },
    validators: { onSubmit: dependencyFormSchema },
    onSubmit: async ({ value }) => {
      await onAdd(value)
    },
  })
  const issueId = useStore(form.store, (state) => state.values.issueId)
  const options = issues.map((issue) => ({
    value: issue.pageId,
    label: `#${issue.number} ${issue.title}`,
  }))
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      <div className="grid items-end gap-4 md:grid-cols-[1fr_1fr_auto]">
        <form.Field name="issueId">
          {(field) => (
            <TaskSelectField
              id={id + field.name}
              name={field.name}
              label="Issue"
              placeholder="Choose issue"
              value={field.state.value}
              items={options}
              errors={field.state.meta.errors}
              onBlur={field.handleBlur}
              onChange={(value) => {
                field.handleChange(value)
                onSelectIssue(value)
                if (form.state.values.dependsOnId === value)
                  form.setFieldValue("dependsOnId", "")
              }}
            />
          )}
        </form.Field>
        <form.Field name="dependsOnId">
          {(field) => (
            <TaskSelectField
              id={id + field.name}
              name={field.name}
              label="Blocked by"
              placeholder="Choose dependency"
              value={field.state.value}
              items={options.filter((option) => option.value !== issueId)}
              errors={field.state.meta.errors}
              onBlur={field.handleBlur}
              onChange={field.handleChange}
            />
          )}
        </form.Field>
        <form.Subscribe selector={(state) => state.isSubmitting}>
          {(submitting) => (
            <Button type="submit" disabled={submitting}>
              Add dependency
            </Button>
          )}
        </form.Subscribe>
      </div>
    </form>
  )
}
