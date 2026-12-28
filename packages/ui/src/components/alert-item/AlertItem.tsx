import { Children, ComponentProps, forwardRef, isValidElement, ReactElement, ReactNode } from 'react'

import { Layout } from '@components/layout'
import { cn } from '@utils/cn'
import { cva, type VariantProps } from 'class-variance-authority'

import { Link, LinkProps } from '../link'
import { TimeAgoCard } from '../time-ago-card'
import { AlertItemDescription } from './AlertItemDescription'
import { AlertItemLink } from './AlertItemLink'
import { AlertItemTitle } from './AlertItemTitle'

function extractTextContent(node: ReactNode): string {
  if (typeof node === 'string') return node
  if (typeof node === 'number') return String(node)
  if (!node) return ''
  if (Array.isArray(node)) return node.map(extractTextContent).join('')
  if (isValidElement(node)) return extractTextContent((node.props as { children?: ReactNode }).children)
  return ''
}

/** Meaning of the item, not decoration. Sets the colour. */
export type AlertItemTheme =
  /** @whenToUse A neutral item. */
  | 'info'
  /** @whenToUse Something finished successfully. */
  | 'success'
  /** @whenToUse Something needs attention, but the person can proceed. */
  | 'warning'
  /** @whenToUse An error, or something is blocked. */
  | 'danger'

export const alertItemVariants = cva('cn-alert-item', {
  variants: {
    theme: {
      info: 'cn-alert-item-info',
      success: 'cn-alert-item-success',
      warning: 'cn-alert-item-warning',
      danger: 'cn-alert-item-danger'
    },
    read: {
      true: '',
      false: 'cn-alert-item-unread'
    },
    selected: {
      true: 'bg-[var(--cn-set-brand-outline-bg)]',
      false: ''
    },
    clickable: {
      true: 'cursor-pointer duration-150 ease-in-out hover:bg-cn-hover',
      false: ''
    }
  },
  defaultVariants: {
    read: true,
    clickable: false
  }
})

export interface AlertItemProps extends Omit<ComponentProps<'div'>, 'ref'>, VariantProps<typeof alertItemVariants> {
  /** Meaning of the item, not decoration. Sets the colour. */
  theme: AlertItemTheme
  /** Highlights the row. Use it for the item the person has open. */
  selected?: boolean
  /** Set to false for an unread item: it shows an unread dot and unread styling. The default is true. */
  read?: boolean
  /** When the item happened. Shown as a relative time at the right of the row. */
  timestamp?: string | number | null
  /** Makes the whole row a link to this path. Use it, or onClick, not both. */
  to?: string
  /** Props for the row link, such as aria-label. Only used when to is set. */
  linkProps?: Omit<LinkProps, 'to'>
  /** Makes the whole row a button. With to set, it also runs on a normal click of the row link, not on Cmd, Ctrl or Shift clicks. */
  onClick?: () => void
  /** AlertItem.Title, AlertItem.Description and AlertItem.Link, one of each. Anything else is not shown. */
  children: ReactNode
  /** Do not use. Use the component's own props; if they can't do it, report the gap to the design system team. */
  className?: string
  /** Do not use. It is set from to and onClick. */
  clickable?: boolean
}

function partitionChildren(children: ReactNode) {
  let title: ReactElement | null = null
  let description: ReactElement | null = null
  let link: ReactElement | null = null

  Children.forEach(children, child => {
    if (!isValidElement(child)) return

    if (child.type === AlertItemTitle) {
      title = child
    } else if (child.type === AlertItemDescription) {
      description = child
    } else if (child.type === AlertItemLink) {
      link = child
    }
  })

  return { title, description, link }
}

export const AlertItemComp = forwardRef<HTMLDivElement, AlertItemProps>(
  ({ className, children, theme, read = true, selected = false, timestamp, to, linkProps, onClick, ...props }, ref) => {
    const { title, description, link } = partitionChildren(children)

    const withLink = Boolean(to)
    const withButton = !to && !!onClick
    const isClickable = withLink || withButton

    const titleText = extractTextContent(title)
    const overlayAriaLabel = linkProps?.['aria-label'] ?? titleText

    const handleLinkClick = (e: React.MouseEvent) => {
      // If modifier keys are pressed (Cmd+click, Ctrl+click, Shift+click),
      // let the browser handle it (opens in new tab/window) - don't call onClick
      if (e.metaKey || e.ctrlKey || e.shiftKey) {
        return
      }
      onClick?.()
    }

    return (
      <Layout.Horizontal
        ref={ref}
        className={cn(alertItemVariants({ theme, read, clickable: isClickable, selected }), className)}
        {...props}
      >
        {to && (
          <Link
            className="cn-alert-item-clickable-block absolute inset-0 z-0 !w-full"
            to={to}
            {...(linkProps || {})}
            aria-label={overlayAriaLabel}
            onClick={handleLinkClick}
          />
        )}
        {withButton && (
          <button
            type="button"
            className="cn-alert-item-clickable-block absolute inset-0 z-0 !w-full"
            aria-label={overlayAriaLabel}
            onClick={() => onClick?.()}
          />
        )}
        <Layout.Horizontal align="baseline" gap="2xs" className="flex-1 truncate py-cn-md pl-cn-xl pr-cn-md">
          <Layout.Vertical gap="2xs" className="min-w-0 flex-1">
            {title}
            {description}
            {link}
          </Layout.Vertical>
          <TimeAgoCard
            triggerClassName="shrink-0 z-10"
            timestamp={timestamp}
            textProps={{ variant: 'body-normal', color: 'foreground-3' }}
          />
          <span
            className={cn('cn-alert-item-indicator', !read && 'cn-alert-item-indicator-unread')}
            aria-label={read ? 'Read' : 'Unread'}
          />
        </Layout.Horizontal>
      </Layout.Horizontal>
    )
  }
)

AlertItemComp.displayName = 'AlertItem'
