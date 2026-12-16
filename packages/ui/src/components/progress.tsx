import { forwardRef, HTMLAttributes, useMemo } from 'react'

import { cn } from '@/utils/cn'
import { Text } from '@components/text'
import { generateAlphaNumericHash } from '@utils/utils'
import { cva, type VariantProps } from 'class-variance-authority'

import { IconV2, type IconV2NamesType } from './icon-v2'

const progressVariants = cva('cn-progress', {
  variants: {
    size: {
      sm: 'cn-progress-sm',
      md: '',
      lg: 'cn-progress-lg'
    },
    state: {
      default: '',
      processing: 'cn-progress-processing',
      completed: 'cn-progress-completed',
      paused: 'cn-progress-paused',
      failed: 'cn-progress-failed'
    },
    color: {
      gray: 'cn-progress-color-gray',
      blue: 'cn-progress-color-blue',
      brown: 'cn-progress-color-brown',
      cyan: 'cn-progress-color-cyan',
      green: 'cn-progress-color-success',
      'forest-green': 'cn-progress-color-forest-green',
      indigo: 'cn-progress-color-indigo',
      lime: 'cn-progress-color-lime',
      mint: 'cn-progress-color-mint',
      orange: 'cn-progress-color-orange',
      pink: 'cn-progress-color-pink',
      purple: 'cn-progress-color-purple',
      red: 'cn-progress-color-danger',
      violet: 'cn-progress-color-violet',
      yellow: 'cn-progress-color-warning'
    }
  },
  defaultVariants: {
    size: 'md',
    state: 'default'
  }
})

type ProgressColor = NonNullable<VariantProps<typeof progressVariants>['color']>
type ProgressState = NonNullable<VariantProps<typeof progressVariants>['state']>

const getIconName = (state: VariantProps<typeof progressVariants>['state']): IconV2NamesType => {
  if (state === 'completed') return 'check-circle'
  if (state === 'paused') return 'pause'
  if (state === 'failed') return 'xmark-circle'
  return 'clock'
}

interface CommonProgressProps extends HTMLAttributes<HTMLDivElement> {
  id?: string
  size?: VariantProps<typeof progressVariants>['size']
  label?: string
  description?: string
  subtitle?: string
  className?: string
  hideContainer?: boolean
}

interface StateProgressProps extends CommonProgressProps {
  /** Visual state of the progress. Mutually exclusive with `color`. */
  state?: ProgressState
  color?: never
}

interface ColorProgressProps extends CommonProgressProps {
  state?: never
  /** Theme color for the bar fill. Mutually exclusive with `state`. */
  color: ProgressColor
}

type StateOrColorProps = StateProgressProps | ColorProgressProps

interface DeterminateProgressProps {
  value: number
  hidePercentage?: boolean
  hideIcon?: boolean
  /** `default` fills to `value`. `indeterminate` has no known progress and takes no `value`, `hidePercentage` or `hideIcon`. */
  variant?: 'default'
}
interface IndeterminateProgressProps {
  value?: never
  hidePercentage?: never
  hideIcon?: never
  variant: 'indeterminate'
}

type ProgressProps = (DeterminateProgressProps | IndeterminateProgressProps) & StateOrColorProps

const Progress = forwardRef<HTMLProgressElement, ProgressProps>(
  (
    {
      id: defaultId,
      variant = 'default',
      state,
      size = 'md',
      hideIcon = false,
      label,
      description,
      subtitle,
      hidePercentage = false,
      value = 0,
      color,
      className,
      hideContainer = false,
      ...props
    },
    ref
  ) => {
    const percentageValue = Math.round(Math.min(Math.max(0, value), 1) * 100 * 100) / 100 || 0

    const id = useMemo(() => defaultId || `progress-${generateAlphaNumericHash(10)}`, [defaultId])

    const getIcon = () => {
      if (hideIcon || variant === 'indeterminate') return null
      const iconName: IconV2NamesType = getIconName(state)
      return <IconV2 className="cn-progress-icon" name={iconName} skipSize />
    }

    const getProgress = () => {
      if (variant === 'indeterminate') {
        return (
          <>
            <progress ref={ref} className="cn-progress-root" id={id} />
            <div className="cn-progress-overlay-box">
              <div className="cn-progress-overlay">
                <div className="cn-progress-indeterminate-fake" />
              </div>
            </div>
          </>
        )
      }

      return (
        <>
          <progress
            ref={ref}
            className="cn-progress-root"
            id={id}
            value={percentageValue}
            max={hideContainer ? percentageValue : 100}
          />

          {state === 'processing' && (
            <div className="cn-progress-overlay-box">
              <div className="cn-progress-overlay">
                <div
                  className="cn-progress-processing-fake"
                  style={{ transform: `translateX(-${100 - percentageValue}%)` }}
                />
              </div>
            </div>
          )}
        </>
      )
    }

    return (
      <div className={cn(progressVariants({ size, state, color }), className)} {...props}>
        {(label || !hidePercentage || !hideIcon) && (
          <label className="cn-progress-header" htmlFor={id}>
            <div className="cn-progress-header-left">
              {label && (
                <Text variant="body-normal" color="foreground-1" truncate>
                  {label}
                </Text>
              )}
            </div>
            <div className="cn-progress-header-right">
              {!hidePercentage && variant === 'default' && (
                <Text variant="body-normal" color="foreground-1">
                  {percentageValue}%
                </Text>
              )}
              {getIcon()}
            </div>
          </label>
        )}

        <div className="cn-progress-container">{getProgress()}</div>

        {(description || subtitle) && (
          <div className="cn-progress-footer">
            <div className="cn-progress-description-wrap">
              {description && (
                <Text className="cn-progress-description" variant="body-normal" color="foreground-3" truncate>
                  {description}
                </Text>
              )}
            </div>
            {subtitle && (
              <Text className="cn-progress-subtitle" align="right" variant="body-normal" color="foreground-3" truncate>
                {subtitle}
              </Text>
            )}
          </div>
        )}
      </div>
    )
  }
)

Progress.displayName = 'Progress'

export { Progress }
