"use client"

import { useId, useState, type ComponentProps } from "react"
import { format, isValid, parse } from "@gorth-com/primitive/cores/date-fns"
import { CalendarIcon } from "@gorth-com/primitive/cores/lucide"
import { Calendar } from "@gorth-com/primitive/custom/calendar"
import { Input } from "@gorth-com/primitive/custom/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@gorth-com/primitive/custom/input-group"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@gorth-com/primitive/custom/popover"

const displayFormat = "MMMM dd, yyyy"
const storageFormat = "yyyy-MM-dd"

function parseDay(text: string) {
  for (const pattern of [displayFormat, "MM/dd/yyyy", storageFormat]) {
    const day = parse(text.trim(), pattern, new Date(2000, 0, 1))
    if (
      isValid(day) &&
      day.getFullYear() >= 100 &&
      day.getFullYear() <= 9999 &&
      (pattern === storageFormat
        ? /^\d{4}-\d{2}-\d{2}$/.test(text.trim())
        : /\d{4}$/.test(text.trim()))
    )
      return day
  }
}

export interface DatePickerInputProps extends Pick<
  ComponentProps<"input">,
  | "id"
  | "name"
  | "disabled"
  | "readOnly"
  | "required"
  | "aria-label"
  | "aria-invalid"
  | "aria-describedby"
  | "className"
> {
  /** Local yyyy-MM-dd or yyyy-MM-ddTHH:mm, without a UTC conversion. */
  value: string
  onValueChange: (value: string) => void
  onBlur?: () => void
  onValidityChange?: (valid: boolean) => void
  withTime?: boolean
}

export function DatePickerInput({
  value,
  onValueChange,
  onBlur,
  onValidityChange,
  withTime = false,
  id,
  name,
  className,
  disabled,
  readOnly,
  required,
  ...aria
}: DatePickerInputProps) {
  const uid = useId()
  const [today] = useState(() => new Date())
  const [open, setOpen] = useState(false)
  const [month, setMonth] = useState<Date>()
  const [draft, setDraft] = useState<string>()
  const [touched, setTouched] = useState(false)
  const [day, time] = value.split("T")
  const [emptyTime, setEmptyTime] = useState<string>()
  const missingTime = !!day && emptyTime === value
  const selected = parseDay(day)
  const text = draft ?? (selected ? format(selected, displayFormat) : "")
  const parsed = draft === undefined ? selected : parseDay(text)
  const invalid = !!text && !parsed
  const locked = disabled || readOnly

  function commit(date: Date | undefined) {
    const next = date
      ? format(date, storageFormat) + (withTime ? "T" + (time || "00:00") : "")
      : ""
    setDraft(undefined)
    setEmptyTime(undefined)
    onValidityChange?.(true)
    if (next !== value) onValueChange(next)
  }

  return (
    <div className="flex min-w-0 flex-wrap items-start gap-2">
      <div className="min-w-40 flex-1">
        <InputGroup className={className}>
          <InputGroupInput
            {...aria}
            id={id ?? uid}
            required={required}
            disabled={disabled}
            readOnly={readOnly}
            value={text}
            placeholder="June 01, 2025"
            autoComplete="off"
            aria-invalid={invalid && touched ? true : aria["aria-invalid"]}
            aria-expanded={open}
            role="combobox"
            aria-haspopup="dialog"
            aria-controls={open ? uid + "-calendar" : undefined}
            ref={(node) => {
              node?.setCustomValidity(invalid ? "Enter a valid date." : "")
            }}
            onChange={(event) => {
              const raw = event.target.value
              const date = parseDay(raw)
              setDraft(raw)
              onValidityChange?.(!raw || (!!date && !missingTime))
              if (date) setMonth(date)
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown" && !locked) {
                event.preventDefault()
                setMonth(parsed)
                setOpen(true)
              }
              if (event.key === "Escape") {
                setDraft(undefined)
                onValidityChange?.(true)
                setOpen(false)
              }
              if (event.key === "Enter" && !invalid && draft !== undefined)
                commit(parsed)
            }}
            onBlur={() => {
              setTouched(true)
              if (!invalid && draft !== undefined) commit(parsed)
              onBlur?.()
            }}
          />
          <InputGroupAddon align="inline-end">
            <Popover
              open={open}
              onOpenChange={(next) => {
                setOpen(next)
                if (!next) {
                  setMonth(undefined)
                  onBlur?.()
                }
              }}
            >
              <PopoverTrigger
                render={
                  <InputGroupButton
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    disabled={locked}
                    aria-label="Select date"
                  >
                    <CalendarIcon />
                  </InputGroupButton>
                }
              />
              <PopoverContent
                id={uid + "-calendar"}
                className="w-auto overflow-hidden p-0"
                align="end"
                alignOffset={-8}
                sideOffset={10}
              >
                <Calendar
                  mode="single"
                  captionLayout="dropdown"
                  selected={parsed}
                  month={month ?? parsed ?? today}
                  startMonth={new Date(1900, 0)}
                  endMonth={new Date(today.getFullYear() + 100, 11)}
                  onMonthChange={setMonth}
                  onSelect={(date) => {
                    commit(date)
                    setOpen(false)
                    setMonth(undefined)
                    onBlur?.()
                  }}
                />
              </PopoverContent>
            </Popover>
          </InputGroupAddon>
        </InputGroup>
        {invalid && touched ? (
          <p role="alert" className="text-sm text-destructive">
            Enter a valid date.
          </p>
        ) : null}
      </div>
      {withTime ? (
        <Input
          type="time"
          className="w-32"
          aria-label={(aria["aria-label"] ?? name ?? "Date") + " time"}
          disabled={disabled || !day}
          readOnly={readOnly}
          required={!!day}
          step={1}
          value={missingTime ? "" : (time ?? "")}
          onBlur={onBlur}
          onChange={(event) => {
            const clock = event.target.value
            setEmptyTime(clock ? undefined : value)
            onValidityChange?.(!!clock && !invalid)
            if (clock) onValueChange(day + "T" + clock)
          }}
        />
      ) : null}
      {name ? (
        <input type="hidden" name={name} disabled={disabled} value={value} />
      ) : null}
    </div>
  )
}

export interface DateRangePickerInputProps {
  id: string
  from: string
  to: string
  onValueChange: (from: string, to: string) => void
  onBlur?: () => void
  invalid?: boolean
}

export function DateRangePickerInput({
  id,
  from,
  to,
  onValueChange,
  onBlur,
  invalid,
}: DateRangePickerInputProps) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<string>()
  const [month, setMonth] = useState<Date>()
  const start = parseDay(from)
  const end = parseDay(to)
  const text =
    draft ??
    [
      start ? format(start, "MMM dd, yyyy") : "",
      end ? format(end, "MMM dd, yyyy") : "",
    ].join(end ? " – " : "")
  const parts = text.split(/\s*[–—]\s*|\s+-\s+/)
  const first = parseDay(parts[0])
  const last = parseDay(parts[1] ?? "")
  const malformed =
    parts.length > 2 || (!!parts[0] && !first) || (!!parts[1] && !last)
  function commit(a?: Date, b?: Date) {
    setDraft(undefined)
    onValueChange(
      a ? format(a, storageFormat) : "",
      b ? format(b, storageFormat) : "",
    )
  }
  return (
    <InputGroup>
      <InputGroupInput
        id={id}
        value={text}
        placeholder="Jun 01, 2025 – Jun 14, 2025"
        aria-invalid={invalid}
        autoComplete="off"
        ref={(node) => {
          node?.setCustomValidity(malformed ? "Enter a valid date range." : "")
        }}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => {
          if (draft !== undefined && !malformed) commit(first, last)
          onBlur?.()
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault()
            setOpen(true)
          }
          if (e.key === "Enter" && draft !== undefined && !malformed)
            commit(first, last)
          if (e.key === "Escape") setDraft(undefined)
        }}
      />
      <InputGroupAddon align="inline-end">
        <Popover
          open={open}
          onOpenChange={(next) => {
            setOpen(next)
            if (!next) {
              setMonth(undefined)
              onBlur?.()
            }
          }}
        >
          <PopoverTrigger
            render={
              <InputGroupButton
                type="button"
                size="icon-xs"
                variant="ghost"
                aria-label="Select date range"
              >
                <CalendarIcon />
              </InputGroupButton>
            }
          />
          <PopoverContent
            align="end"
            alignOffset={-8}
            sideOffset={10}
            className="w-auto overflow-auto p-0"
          >
            <Calendar
              mode="range"
              min={1}
              numberOfMonths={2}
              month={month ?? first ?? last}
              onMonthChange={setMonth}
              selected={{ from: first, to: last }}
              onSelect={(range) => {
                commit(range?.from, range?.to)
                if (range?.to) {
                  setOpen(false)
                  setMonth(undefined)
                  onBlur?.()
                }
              }}
            />
          </PopoverContent>
        </Popover>
      </InputGroupAddon>
    </InputGroup>
  )
}
