import { forwardRef } from 'react'

import { Button, ButtonSizes, type ButtonVariants } from '../button'
import { useCopyButton, UseCopyButtonProps } from './use-copy-button'

export interface CopyButtonProps extends Omit<UseCopyButtonProps, 'copyData'> {
  /** The text to copy, or a function that returns it when the button is clicked. */
  name: string | (() => string)
  /** Do not use. Use the component's own props; if they can't do it, report the gap to the design system team. */
  className?: string
  /** Look of the button. Defaults to `outline`. */
  buttonVariant?: ButtonVariants
  /** Size of the button. Defaults to `sm`. */
  size?: ButtonSizes
  /** Size of the copy icon. Defaults to `sm`. */
  iconSize?: UseCopyButtonProps['iconSize']
}

/**
 * An icon-only button that copies text to the clipboard. The icon changes to a check for a second
 * after a successful copy, and an error toast shows if the copy fails. Pressing it does not trigger
 * clicks on a parent row or submit a form.
 *
 * @whenToUse Let the user copy a value such as an id, a URL or a SHA.
 * @whenToNotUse A button that copies as one of several actions with a text label (use Button).
 */
export const CopyButton = forwardRef<HTMLButtonElement, CopyButtonProps>(
  ({ name, className, buttonVariant = 'outline', iconSize = 'sm', size = 'sm', onClick, color }, ref) => {
    const { copyButtonProps, CopyIcon } = useCopyButton({ onClick, copyData: name, iconSize, color })

    return (
      <Button ref={ref} className={className} type="button" variant={buttonVariant} size={size} {...copyButtonProps}>
        {CopyIcon}
      </Button>
    )
  }
)
CopyButton.displayName = 'CopyButton'
