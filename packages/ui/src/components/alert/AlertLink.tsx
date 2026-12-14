import { forwardRef, type ForwardRefExoticComponent, type ReactNode, type RefAttributes } from 'react'

import { Link, LinkProps } from '@components/link'
import { Slot } from '@radix-ui/react-slot'
import { cn } from '@utils/cn'

type AlertLinkCommon = {
  /** Do not use. Use the component's own props; if they can't do it, report the gap to the design system team. */
  className?: string
}

export type AlertLinkProps =
  | (LinkProps &
      AlertLinkCommon & {
        /** Renders the single child (such as a router Link) as the link instead of the built-in one. The child owns the link, so external, className and the other link props stop applying. */
        asChild?: false
      })
  | (AlertLinkCommon & {
      /** Renders the single child (such as a router Link) as the link instead of the built-in one. The child owns the link, so external, className and the other link props stop applying. */
      asChild: true
      children: ReactNode
      external?: boolean
    })

export const AlertLink: ForwardRefExoticComponent<AlertLinkProps & RefAttributes<HTMLAnchorElement>> = forwardRef<
  HTMLAnchorElement,
  AlertLinkProps
>(({ external, asChild = false, children, className, ...linkProps }, ref) => {
  if (asChild) {
    return (
      <div className="cn-alert-link-wrapper">
        <Slot ref={ref}>{children}</Slot>
      </div>
    )
  }

  return (
    <div className="cn-alert-link-wrapper">
      <Link
        ref={ref}
        variant="default"
        suffixIcon
        className={cn('cn-alert-link', className)}
        {...({ ...linkProps, external } as LinkProps)}
      >
        {children}
      </Link>
    </div>
  )
})

AlertLink.displayName = 'AlertLink'
