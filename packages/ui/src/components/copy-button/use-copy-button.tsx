import { MouseEvent, useEffect, useState } from 'react'

import copy from 'clipboard-copy'

import { ButtonProps } from '../button'
import { IconPropsV2, IconV2, IconV2Color } from '../icon-v2/icon-v2'
import { toast } from '../toast/toasts'

export interface UseCopyButtonProps {
  /** Called after the copy is attempted. Use it to track the click; the copy itself needs no handler. */
  onClick?: (e: MouseEvent<HTMLButtonElement>) => void
  /** The text to copy, or a function that returns it when the button is pressed. */
  copyData: string | (() => string)
  /** Size of the copy icon. */
  iconSize?: IconPropsV2['size']
  /** Colour of the copy icon. */
  color?: IconV2Color
}

/**
 * Copy-to-clipboard behaviour for a custom button. Returns `copyButtonProps` to spread on a Button
 * (icon-only, labelled "Copy", with a tooltip), `CopyIcon` to render inside it, and `copied`, which is
 * true for one second after a successful copy. Pressing the button stops the click from reaching parent
 * elements and shows an error toast if the copy fails.
 *
 * @whenToUse Put a copy action inside a button group or another control where CopyButton does not fit.
 * @whenToNotUse A standalone copy button (use CopyButton).
 */
export const useCopyButton = ({ onClick, copyData, color, iconSize }: UseCopyButtonProps) => {
  const [copied, setCopied] = useState(false)

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()
    e.preventDefault()

    // Handle the copy operation asynchronously (clipboard API is async)
    const performCopy = async () => {
      try {
        // Resolve copyData - string or sync function
        const textToCopy = typeof copyData === 'function' ? copyData() : copyData

        // Use clipboard-copy library for cross-browser compatibility
        await copy(textToCopy)
        setCopied(true)
      } catch (error) {
        // Handle potential errors from copy operation
        toast.danger({
          title: 'Failed to copy',
          description: error instanceof Error ? error.message : 'An unknown error occurred'
        })
      }
    }

    performCopy()
    onClick?.(e)
  }

  useEffect(() => {
    let timeoutId: number

    if (copied) {
      timeoutId = window.setTimeout(() => setCopied(false), 1000)
    }

    return () => {
      clearTimeout(timeoutId)
    }
  }, [copied])

  const iconColor = copied ? 'success' : color
  const changeIcon = copied ? 'check' : 'copy'

  const copyButtonProps: ButtonProps = {
    iconOnly: true,
    'aria-label': 'Copy',
    onClick: handleClick,
    tooltipProps: {
      content: 'Copy'
    }
  }

  return {
    copied,
    CopyIcon: <IconV2 color={iconColor} name={changeIcon} size={iconSize} />,
    copyButtonProps
  }
}
