import { forwardRef, PropsWithChildren } from 'react'

import { cn } from '@utils/cn'

import { Text } from '../text'

export interface AlertItemTitleProps extends PropsWithChildren<React.HTMLAttributes<HTMLDivElement>> {
  className?: string
}

export const AlertItemTitle = forwardRef<HTMLDivElement, AlertItemTitleProps>(({ className, children }, ref) => {
  return (
    <Text ref={ref} variant="body-strong" color="foreground-1" truncate className={cn('flex-1 min-w-0', className)}>
      {children}
    </Text>
  )
})

AlertItemTitle.displayName = 'AlertItemTitle'
