import { PropsWithChildren } from 'react'

import { Text } from '@components/text'
import { cn } from '@utils/cn'

interface CaptionProps extends PropsWithChildren<React.HTMLAttributes<HTMLElement>> {
  /** The hint text shown under the field. */
  children?: React.ReactNode
  /** Do not use. Use the component's own props; if they can't do it, report the gap to the design system team. */
  className?: string
}

/**
 * Caption component that renders supplementary text below form inputs.
 * Used to provide additional context or hints for form fields.
 * @whenToUse Building a custom form field that needs a hint under it.
 * @whenToNotUse On a standard input, which has its own caption prop. For text elsewhere on a page, use Text.
 * @example
 * <Caption>This is a caption</Caption>
 */
export function Caption({ children, className }: CaptionProps) {
  return (
    <Text as="span" className={cn('mt-cn-3xs', className)}>
      {children}
    </Text>
  )
}
