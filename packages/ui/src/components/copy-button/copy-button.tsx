import { forwardRef } from 'react'

import { Button, ButtonSizes, type ButtonVariants } from '../button'
import { useCopyButton, UseCopyButtonProps } from './use-copy-button'

export interface CopyButtonProps extends Omit<UseCopyButtonProps, 'copyData'> {
  name: string | (() => string)
  className?: string
  buttonVariant?: ButtonVariants
  size?: ButtonSizes
}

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
