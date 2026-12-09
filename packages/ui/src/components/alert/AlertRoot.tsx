import { CSSProperties, forwardRef, PropsWithChildren, useLayoutEffect, useRef, useState } from 'react'

import { useTranslation } from '@/context'
import { Button } from '@components/button'
import { IconNameMapV2, IconV2 } from '@components/icon-v2'
import { useResizeObserver } from '@hooks/use-resize-observer'
import type { Expect, SameValues } from '@utils/assert-types'
import { cn } from '@utils/cn'
import { cva, type VariantProps } from 'class-variance-authority'

const alertVariants = cva('cn-alert', {
  variants: {
    theme: {
      info: 'cn-alert-info',
      danger: 'cn-alert-danger',
      warning: 'cn-alert-warning',
      success: 'cn-alert-success'
    }
  },
  defaultVariants: {
    theme: 'info'
  }
})

const iconMap: Record<NonNullable<VariantProps<typeof alertVariants>['theme']>, keyof typeof IconNameMapV2> = {
  info: 'info-circle',
  danger: 'xmark-circle',
  warning: 'warning-triangle',
  success: 'check-circle'
}

const MAX_HEIGHT = 138

/** Meaning of the message, not decoration. Sets the icon and colour. */
type AlertTheme =
  /** @whenToUse A neutral notice. The default. */
  | 'info'
  /** @whenToUse Something finished successfully. */
  | 'success'
  /** @whenToUse Something needs attention, but the person can proceed. */
  | 'warning'
  /** @whenToUse An error, or something is blocked. */
  | 'danger'

// Guard: this hand-written union must list exactly the cva variants. Typecheck fails if they drift.
type _AlertTheme = Expect<SameValues<AlertTheme, NonNullable<VariantProps<typeof alertVariants>['theme']>>>

export interface AlertRootProps extends PropsWithChildren<VariantProps<typeof alertVariants>> {
  /** Meaning of the message, not decoration. Sets the icon and colour. */
  theme?: AlertTheme | null
  /** Do not use. Use the component's own props; if they can't do it, report the gap to the design system team. */
  className?: string
  /** Do not use. Use the component's own props; if they can't do it, report the gap to the design system team. */
  textWrapClassName?: string
  /** Adds a close button. Once closed it stays hidden until the page reloads. Use for notices, not for errors people must act on. */
  dismissible?: boolean
  /** Called after the person closes the alert. Only fires when dismissible is set. */
  onDismiss?: () => void
  /** Collapses long content behind a Show more button. Has no effect unless the content is taller than about 138px. */
  expandable?: boolean
}

export const AlertRoot = forwardRef<HTMLDivElement, AlertRootProps>(
  ({ className, textWrapClassName, theme, children, dismissible, onDismiss, expandable }, ref) => {
    const { t } = useTranslation()
    const [isVisible, setIsVisible] = useState(true)
    const [isExpanded, setIsExpanded] = useState(false)
    const [isOverflowing, setIsOverflowing] = useState(false)
    const contentRef = useRef<HTMLDivElement>(null)

    const handleDismiss = () => {
      setIsVisible(false)
      onDismiss?.()
    }

    const iconName: keyof typeof IconNameMapV2 = iconMap[theme ?? 'info']

    const toggleExpand = () => setIsExpanded(prev => !prev)

    const shouldShowButton = expandable && isOverflowing

    const alertStyle = {
      '--cn-alert-min-h': `${MAX_HEIGHT}px`
    } as CSSProperties

    useResizeObserver(
      contentRef,
      el => {
        if (!el) return
        const { scrollHeight } = el
        setIsOverflowing(scrollHeight > MAX_HEIGHT)
      },
      100
    )

    useLayoutEffect(() => {
      if (!expandable || !contentRef.current) return

      const el = contentRef.current
      setIsOverflowing(el.scrollHeight > MAX_HEIGHT)
    }, [children, expandable])

    if (!isVisible) return null

    return (
      <div ref={ref} role="alert" className={cn(alertVariants({ theme }), className)} style={alertStyle}>
        {dismissible && (
          <Button
            className="cn-alert-close-button"
            onClick={handleDismiss}
            type="button"
            variant="transparent"
            size="sm"
            iconOnly
            aria-label={t('component:alert.close', 'Close alert')}
            ignoreIconOnlyTooltip
          >
            <IconV2 className="cn-alert-close-button-icon" name="xmark" />
          </Button>
        )}

        <IconV2 className="cn-alert-icon" name={iconName} size="md" />

        <div className={cn('cn-alert-text-wrap', { 'cn-alert-text-wrap-expanded': isExpanded }, textWrapClassName)}>
          <div
            className={cn('cn-alert-content-box', {
              'cn-alert-content-expanded': isExpanded,
              'cn-alert-content-overflow': shouldShowButton
            })}
          >
            <div
              ref={contentRef}
              className={cn('cn-alert-content', { 'cn-alert-min-h-content': shouldShowButton })}
              role="region"
              aria-label={t('component:alert.contentRegion', 'Alert content')}
            >
              {children}
            </div>
          </div>

          {shouldShowButton && (
            <>
              <Button
                className="cn-alert-expand-button"
                onClick={toggleExpand}
                type="button"
                variant="transparent"
                aria-expanded={isExpanded}
              >
                {isExpanded ? t('component:alert.showLess', 'Show less') : t('component:alert.showMore', 'Show more')}
                <IconV2
                  className={cn('cn-alert-expand-button-icon', {
                    'cn-alert-expand-button-icon-rotate-180': isExpanded
                  })}
                  name="nav-arrow-down"
                />
              </Button>
            </>
          )}
        </div>

        {shouldShowButton && (
          <div className={cn('cn-alert-fade-overlay', { 'cn-alert-fade-overlay-not-visible': isExpanded })} />
        )}
      </div>
    )
  }
)

AlertRoot.displayName = 'AlertRoot'
