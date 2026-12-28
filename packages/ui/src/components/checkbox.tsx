import { ComponentPropsWithoutRef, ElementRef, forwardRef } from 'react'

import { cn } from '@/utils/cn'
import * as CheckboxPrimitive from '@radix-ui/react-checkbox'
import { cva } from 'class-variance-authority'

import { FormCaption } from './form-primitives/form-caption'
import { Label } from './form-primitives/label'
import { IconV2 } from './icon-v2/icon-v2'
import { TextProps } from './text'

const checkboxVariants = cva('cn-checkbox-root', {
  variants: {
    error: {
      true: 'cn-checkbox-error'
    }
  },
  defaultVariants: {
    error: false
  }
})

export interface CheckboxProps extends ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root> {
  /** Text shown beside the checkbox. Clicking it toggles the checkbox. */
  label?: string
  /** Helper text shown under the label. */
  caption?: string
  /** Shows the checkbox in its error state. */
  error?: boolean
  /** Leave unset for no required marker. Set to false to show a required asterisk (*) after the label. */
  showOptionalLabel?: boolean
  /** Cuts a long label to one line with an ellipsis. Defaults to true. Set to false to let the label wrap. */
  truncateLabel?: boolean
  /** Text style of the caption. */
  captionVariant?: TextProps['variant']
  /** Do not use. Use the component's own props; if they can't do it, report the gap to the design system team. */
  className?: string
}

/**
 * A checkbox with an optional label and caption. Supports checked, unchecked and indeterminate
 * (`checked="indeterminate"`) states. Built on the Radix UI checkbox.
 *
 * @whenToUse Let the user turn one option on or off, or pick several options from a list.
 * @whenToNotUse Pick exactly one option from a list (use Radio), or an instant on/off setting (use Switch). For a nested list of checkboxes use CheckboxTree.
 */
const Checkbox = forwardRef<ElementRef<typeof CheckboxPrimitive.Root>, Omit<CheckboxProps, 'required'>>(
  ({ className, label, caption, error, showOptionalLabel, truncateLabel = true, captionVariant, ...props }, ref) => {
    const checkboxId = props.id || `checkbox-${Math.random().toString(36).slice(2, 11)}`

    return (
      <div className={cn('cn-checkbox-wrapper', className)}>
        <CheckboxPrimitive.Root id={checkboxId} ref={ref} className={checkboxVariants({ error })} {...props}>
          <CheckboxPrimitive.Indicator className="cn-checkbox-indicator">
            {props.checked === 'indeterminate' ? (
              <IconV2 name="minus" className="cn-icon" size="2xs" />
            ) : (
              <IconV2 name="check" className="cn-icon" size="2xs" />
            )}
          </CheckboxPrimitive.Indicator>
        </CheckboxPrimitive.Root>

        {(label || caption) && (
          <div className="cn-checkbox-label-wrapper">
            <Label
              htmlFor={checkboxId}
              optional={showOptionalLabel !== false}
              className={cn('cn-checkbox-label', { disabled: props.disabled, truncate: truncateLabel })}
            >
              {label}
            </Label>
            <FormCaption disabled={props.disabled} variant={captionVariant}>
              {caption}
            </FormCaption>
          </div>
        )}
      </div>
    )
  }
)
Checkbox.displayName = CheckboxPrimitive.Root.displayName

export { Checkbox }
