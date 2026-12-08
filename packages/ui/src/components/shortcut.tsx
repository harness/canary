import { forwardRef, PropsWithoutRef } from 'react'

import { cn } from '@utils/cn'

import { Text, TextProps } from './text'

export type ShortcutProps = PropsWithoutRef<TextProps>

export const Shortcut = forwardRef<HTMLElement, ShortcutProps>(({ children, className, ...props }, ref) => {
  return (
    <Text ref={ref} variant="caption-normal" className={cn('cn-shortcut', className)} {...props}>
      {children}
    </Text>
  )
})
Shortcut.displayName = 'Shortcut'
