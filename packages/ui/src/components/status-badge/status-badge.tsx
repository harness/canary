import { Children, forwardRef } from 'react'

import { IconNameMapV2, IconV2 } from '@components/icon-v2'
import type { Expect, SameValues } from '@utils/assert-types'
import { cn } from '@utils/cn'
import { cva, type VariantProps } from 'class-variance-authority'

const statusBadgeVariants = cva('cn-badge inline-flex w-fit items-center transition-colors', {
  variants: {
    variant: {
      primary: 'cn-badge-primary',
      secondary: 'cn-badge-secondary',
      outline: 'cn-badge-outline',
      ghost: 'cn-badge-ghost',
      status: 'cn-badge-status'
    },
    size: {
      md: '',
      sm: 'cn-badge-sm'
    },

    theme: {
      muted: 'cn-badge-muted',
      success: 'cn-badge-success',
      warning: 'cn-badge-warning',
      danger: 'cn-badge-danger',
      info: 'cn-badge-info',
      merged: 'cn-badge-merged',
      risk: 'cn-badge-risk'
    }
  },
  defaultVariants: {
    variant: 'primary',
    size: 'md',
    theme: 'muted'
  }
})

export type StatusBadgeTheme =
  | 'muted'
  | 'success'
  /** @whenToUse Degraded, unstable or needs attention. */
  | 'warning'
  /** @whenToUse Failed, broken or critical. Also removed, deleted or revoked. */
  | 'danger'
  | 'info'
  | 'merged'
  | 'risk'
  | null
  | undefined

// Guard: these hand-written unions must list exactly the cva variants. Typecheck fails if they drift.
type _StatusBadgeTheme = Expect<
  SameValues<NonNullable<StatusBadgeTheme>, NonNullable<VariantProps<typeof statusBadgeVariants>['theme']>>
>

export type StatusBadgePulseVariant = 'inner' | 'outer'

// Base props without theme-specific requirements
type BadgeBaseProps = Omit<
  React.HTMLAttributes<HTMLDivElement>,
  'color' | 'role' | 'aria-readonly' | 'tabIndex' | 'onClick'
> & {
  size?: 'sm' | 'md'
  icon?: keyof typeof IconNameMapV2
}

// Status theme props (variant is required)
type StatusBadgeStatusVariantProps = BadgeBaseProps & {
  theme?: StatusBadgeTheme
  variant: 'status'
  /**
   * Animates the status indicator dot. Only valid with `variant="status"`; the other variants type it as `never`.
   *
   * Rules:
   * - Use only for live or in-progress states (online, running, syncing). Don't use it on static labels.
   * - Don't combine with `icon`. `icon` is `never` on the `status` variant.
   * - Don't hand-roll pulse or ping animations through `className`. Use `pulse` and `pulseVariant`.
   * @default false
   */
  pulse?: boolean
  /**
   * How the indicator pulses. Only applies when `pulse` is true; has no effect otherwise.
   * - `inner`: the dot itself fades in and out.
   * - `outer`: rings radiate out from the dot. They paint outside its box, so an ancestor with `overflow: hidden` clips them.
   *
   * Rules:
   * - Default to `inner`.
   * - Don't set `pulseVariant` without `pulse`.
   * - Don't use `outer` inside a container that clips overflow (`overflow: hidden`, scroll containers); the rings will be cut off.
   * @default 'inner'
   */
  pulseVariant?: StatusBadgePulseVariant
  icon?: never
}

// Other theme props (variant is required)
type StatusBadgeOtherThemeProps = BadgeBaseProps & {
  theme?: StatusBadgeTheme
  variant: NonNullable<Exclude<VariantProps<typeof statusBadgeVariants>['variant'], 'status' | 'counter'>> // Make variant required
  pulse?: never
  pulseVariant?: never
}

// Combined props using discriminated union
export type StatusBadgeProps = StatusBadgeOtherThemeProps | StatusBadgeStatusVariantProps

const StatusBadge = forwardRef<HTMLDivElement, StatusBadgeProps>(
  ({ className, variant, size, pulse, pulseVariant = 'inner', theme = 'muted', children, icon, ...props }, ref) => {
    const isStatusVariant = variant === 'status'
    const isOuterPulse = isStatusVariant && !!pulse && pulseVariant === 'outer'
    // `Children.toArray` drops null/undefined/booleans (also inside arrays), so the wrapper only renders for real content
    const hasLabel = Children.toArray(children).length > 0

    return (
      <div
        ref={ref}
        className={cn(
          statusBadgeVariants({
            variant,
            size,
            theme
          }),
          // The badge clips its overflow (`truncate`), which would cut off the rings painted outside the dot
          { 'cn-badge-pulse-outer': isOuterPulse },
          className
        )}
        {...props}
      >
        {isStatusVariant && (
          <span
            className={cn('cn-badge-indicator rounded-cn-full', {
              'animate-pulse motion-reduce:animate-none': pulse && pulseVariant === 'inner',
              'cn-badge-indicator-pulse-outer': isOuterPulse
            })}
            aria-hidden="true"
          />
        )}
        {icon && <IconV2 name={icon} />}
        {isOuterPulse && hasLabel ? <span className="min-w-0 truncate">{children}</span> : children}
      </div>
    )
  }
)

StatusBadge.displayName = 'StatusBadge'

export { StatusBadge, statusBadgeVariants }
