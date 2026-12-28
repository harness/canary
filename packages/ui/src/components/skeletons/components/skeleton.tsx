import { forwardRef, HTMLAttributes } from 'react'

import { cn } from '@utils/cn'

export interface SkeletonBoxProps extends HTMLAttributes<HTMLDivElement> {
  height?: string | number
}

const SkeletonBase = forwardRef<HTMLDivElement, SkeletonBoxProps>(({ className, height, style, ...props }, ref) => {
  const skeletonStyle = height === undefined ? style : { ...style, height }

  return <div className={cn('cn-skeleton-base', className)} ref={ref} style={skeletonStyle} {...props} />
})

SkeletonBase.displayName = 'SkeletonBase'

export { SkeletonBase }
