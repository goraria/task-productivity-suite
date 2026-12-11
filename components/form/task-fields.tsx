import type { ComponentProps } from "react"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@gorth-com/primitive/custom/select"
import {
  Field,
  FieldError,
  FieldLabel,
} from "@gorth-com/primitive/default/field"
import { Input } from "@gorth-com/primitive/default/input"

interface ControlProps {
  id: string
  name?: string
  label: string
  errors: ComponentProps<typeof FieldError>["errors"]
  onBlur: () => void
  disabled?: boolean
}

export function TaskTextField({
  id,
  label,
  errors,
  ...input
}: ControlProps &
  Pick<
    ComponentProps<typeof Input>,
    "value" | "onChange" | "type" | "placeholder"
  >) {
  const invalid = Boolean(errors?.length)
  return (
    <Field data-invalid={invalid}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input {...input} id={id} aria-invalid={invalid} />
      <FieldError errors={errors} />
    </Field>
  )
}

export function TaskSelectField<T extends string>({
  id,
  name,
  label,
  value,
  items,
  errors,
  onBlur,
  onChange,
  disabled,
  placeholder,
}: ControlProps & {
  value: T | ""
  items: { value: T; label: string }[]
  onChange: (value: T) => void
  placeholder?: string
}) {
  const invalid = Boolean(errors?.length)
  return (
    <Field data-invalid={invalid}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Select
        name={name}
        items={items}
        value={value || null}
        disabled={disabled}
        onValueChange={(next) => {
          if (next !== null) onChange(next)
        }}
      >
        <SelectTrigger
          id={id}
          onBlur={onBlur}
          aria-invalid={invalid}
          className="w-full"
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {items.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <FieldError errors={errors} />
    </Field>
  )
}
