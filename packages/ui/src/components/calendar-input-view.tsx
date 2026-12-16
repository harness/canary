import { JSX } from 'react'

import { Calendar } from './calendar'
import { TextInput } from './inputs/text-input'
import { Popover } from './popover'

export interface CalendarInputViewProps {
  /** The selected date as a string that new Date() can parse, such as an ISO date. Leave it out for no selection. */
  value?: string
  /** Called with the picked date. Picking the selected day again deselects it, and this then receives today's date, not an empty value. */
  setValue: (date: Date) => void
  /** Text shown while no date is selected. Defaults to "Select date". */
  placeholder?: string
}

/**
 * A read-only text field that opens a calendar popover to pick a single date.
 * @whenToUse Picking one date in a compact field.
 * @whenToNotUse A date range, use DateRangeV2. Typing a date by hand, since the field is read-only.
 */
export const CalendarInputView = ({
  value,
  setValue,
  placeholder = 'Select date'
}: CalendarInputViewProps): JSX.Element => {
  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <TextInput
          type="text"
          readOnly
          value={value ? new Date(value).toLocaleDateString() : ''}
          placeholder={placeholder}
          className="cursor-pointer"
        />
      </Popover.Trigger>
      <Popover.Content hideArrow>
        <Calendar
          mode="single"
          selected={value ? new Date(value) : undefined}
          onSelect={date => setValue(date ?? new Date())}
        />
      </Popover.Content>
    </Popover.Root>
  )
}
