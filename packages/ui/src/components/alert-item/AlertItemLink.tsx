import { forwardRef } from 'react'

import { Link, LinkProps } from '@components/link'
import { Slot } from '@radix-ui/react-slot'
import { cn } from '@utils/cn'

export type AlertItemLinkProps = LinkProps & {
  /** Renders the single child (such as a router Link) as the link instead of the built-in one. The child owns the link, so external, className and the other link props stop applying. */
  asChild?: boolean
  /** Do not use. Use the component's own props; if they can't do it, report the gap to the design system team. */
  className?: string
}

export const AlertItemLink = forwardRef<HTMLAnchorElement, AlertItemLinkProps>(
  ({ external, asChild = false, children, className, ...linkProps }, ref) => {
    if (asChild) {
      return <Slot ref={ref}>{children}</Slot>
    }

    return (
      <Link
        ref={ref}
        variant="default"
        className={cn('z-10', className)}
        {...(external === true
          ? ({ ...linkProps, external: true, target: '_blank', rel: 'noopener noreferrer' } as Extract<
              LinkProps,
              { external: true }
            >)
          : (linkProps as Extract<LinkProps, { external?: false }>))}
      >
        {children}
      </Link>
    )
  }
)

AlertItemLink.displayName = 'AlertItemLink'
