"use client"

import { useId, useState } from "react"
import { useForm, useStore } from "@gorth-com/primitive/cores/tanstack/form"
import { Button } from "@gorth-com/primitive/custom/button"
import { TaskSelectField, TaskTextField } from "@/components/form/task-fields"
import type { DatabaseProperty, DatabasePropertyType } from "@/lib/productivity"
import { useCreateDatabasePropertyMutation } from "@/queries/productivity"
import {
  databasePropertyFormSchema,
  databasePropertyTypes,
  formulaOperations,
  rollupOperations,
} from "@/schemas/database-property-form"

export function DatabasePropertyForm({
  workspaceId,
  databaseId,
  properties,
}: {
  workspaceId: string
  databaseId: string
  properties: DatabaseProperty[]
}) {
  const id = useId()
  const [create, state] = useCreateDatabasePropertyMutation()
  const [error, setError] = useState("")
  const form = useForm({
    defaultValues: {
      name: "",
      type: "text" as DatabasePropertyType,
      options: "",
      reference: "",
      target: "",
      operation: "add",
      constant: "0",
    },
    validators: { onSubmit: databasePropertyFormSchema },
    onSubmit: async ({ value }) => {
      const { name, type, options, reference, target, operation, constant } =
        value
      setError("")
      const config: Record<string, unknown> =
        type === "formula"
          ? {
              expression: {
                op: operation,
                args: [{ property: reference }, Number(constant)],
              },
            }
          : type === "rollup"
            ? {
                relationPropertyId: reference,
                targetPropertyId: target,
                operation,
              }
            : ["select", "multi_select", "status"].includes(type)
              ? {
                  options: options
                    .split(",")
                    .map((item) => item.trim())
                    .filter(Boolean),
                }
              : {}
      try {
        await create({
          workspaceId,
          databaseId,
          name: name.trim(),
          type,
          config,
          position: properties.length,
        }).unwrap()
        form.setFieldValue("name", "")
      } catch (cause) {
        setError(
          cause instanceof Error ? cause.message : "Unable to add property"
        )
      }
    },
  })
  const type = useStore(form.store, (state) => state.values.type)
  const sourceOptions = properties
    .filter((property) =>
      type === "rollup"
        ? property.type === "relation"
        : ["number", "formula", "rollup"].includes(property.type)
    )
    .map((property) => ({ value: property.id, label: property.name }))

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      <div className="grid items-end gap-4 sm:grid-cols-2">
        <form.Field name="name">
          {(field) => (
            <TaskTextField
              id={id + field.name}
              name={field.name}
              label="Property name"
              value={field.state.value}
              errors={field.state.meta.errors}
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)}
            />
          )}
        </form.Field>
        <form.Field name="type">
          {(field) => (
            <TaskSelectField
              id={id + field.name}
              name={field.name}
              label="Property type"
              value={field.state.value}
              items={databasePropertyTypes.map((value) => ({
                value,
                label: value,
              }))}
              errors={field.state.meta.errors}
              onBlur={field.handleBlur}
              onChange={(value) => {
                field.handleChange(value)
                form.setFieldValue(
                  "operation",
                  value === "rollup" ? "count" : "add"
                )
                form.setFieldValue("reference", "")
              }}
            />
          )}
        </form.Field>
        {["select", "multi_select", "status"].includes(type) && (
          <form.Field name="options">
            {(field) => (
              <TaskTextField
                id={id + field.name}
                name={field.name}
                label="Options"
                placeholder="Options, separated by commas"
                value={field.state.value}
                errors={field.state.meta.errors}
                onBlur={field.handleBlur}
                onChange={(event) => field.handleChange(event.target.value)}
              />
            )}
          </form.Field>
        )}
        {(type === "formula" || type === "rollup") && (
          <form.Field name="reference">
            {(field) => (
              <TaskSelectField
                id={id + field.name}
                name={field.name}
                label="Source property"
                placeholder="Choose a property"
                value={field.state.value}
                items={sourceOptions}
                errors={field.state.meta.errors}
                onBlur={field.handleBlur}
                onChange={field.handleChange}
              />
            )}
          </form.Field>
        )}
        {type === "formula" && (
          <form.Field name="constant">
            {(field) => (
              <TaskTextField
                id={id + field.name}
                name={field.name}
                label="Constant"
                type="number"
                value={field.state.value}
                errors={field.state.meta.errors}
                onBlur={field.handleBlur}
                onChange={(event) => field.handleChange(event.target.value)}
              />
            )}
          </form.Field>
        )}
        {type === "rollup" && (
          <form.Field name="target">
            {(field) => (
              <TaskSelectField
                id={id + field.name}
                name={field.name}
                label="Target property"
                placeholder="Choose a property"
                value={field.state.value}
                items={properties
                  .filter((property) =>
                    ["number", "title", "text"].includes(property.type)
                  )
                  .map((property) => ({
                    value: property.id,
                    label: property.name,
                  }))}
                errors={field.state.meta.errors}
                onBlur={field.handleBlur}
                onChange={field.handleChange}
              />
            )}
          </form.Field>
        )}
        {(type === "formula" || type === "rollup") && (
          <form.Field name="operation">
            {(field) => (
              <TaskSelectField
                id={id + field.name}
                name={field.name}
                label={type === "rollup" ? "Aggregation" : "Operation"}
                value={field.state.value}
                items={(type === "rollup"
                  ? rollupOperations
                  : formulaOperations
                ).map((value) => ({ value, label: value }))}
                errors={field.state.meta.errors}
                onBlur={field.handleBlur}
                onChange={field.handleChange}
              />
            )}
          </form.Field>
        )}
        <form.Subscribe
          selector={(state) => [state.values.name, state.isSubmitting] as const}
        >
          {([name, submitting]) => (
            <div>
              <Button
                type="submit"
                disabled={!name.trim() || submitting || state.isLoading}
              >
                Add property
              </Button>
            </div>
          )}
        </form.Subscribe>
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </form>
  )
}
