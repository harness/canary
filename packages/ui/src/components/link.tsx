import { ComponentPropsWithoutRef, forwardRef, MouseEvent, RefAttributes } from 'react'
import type { LinkProps as LinkBaseProps } from 'react-router-dom'

import { useRouterContext } from '@/context'
import type { Expect, SameValues } from '@utils/assert-types'
import { cn } from '@utils/cn'
import { cva, VariantProps } from 'class-variance-authority'

import { IconPropsV2, IconV2 } from './icon-v2'

export const linkVariants = cva('cn-link', {
  variants: {
    variant: {
      default: 'cn-link-default',
      secondary: 'cn-link-secondary'
    },
    size: {
      md: '',
      sm: 'cn-link-sm'
    },
    noHoverUnderline: {
      true: 'cn-link-no-underline'
    }
  },
  defaultVariants: {
    variant: 'default',
    size: 'md'
  }
})

/** Colour of the link. Use the default unless there is a reason not to. */
type LinkVariant =
  /** @whenToUse The default. The standard link, use it unless there is a reason not to. */
  | 'default'
  /** @whenToUse A quieter link for supporting or low-emphasis text, such as help links in a footer or metadata. */
  | 'secondary'

/** Text size of the link. The default is md. */
type LinkSize =
  /** @whenToUse The default. Matches body text. */
  | 'md'
  /**
   * @whenToUse Only when the surrounding text is small, so the link matches it.
   * @whenToNotUse To make a link less prominent. Use the secondary variant for that.
   */
  | 'sm'

// Guard: these hand-written unions must list exactly the cva variants. Typecheck fails if they drift.
type _LinkVariant = Expect<SameValues<LinkVariant, NonNullable<VariantProps<typeof linkVariants>['variant']>>>
type _LinkSize = Expect<SameValues<LinkSize, NonNullable<VariantProps<typeof linkVariants>['size']>>>

interface LinkCommonProps extends Omit<VariantProps<typeof linkVariants>, 'variant' | 'size'> {
  variant?: LinkVariant | null
  size?: LinkSize | null
  /** Do not use. Use the component's own props; if they can't do it, report the gap to the design system team. */
  className?: string
  /** Shows an icon before the link text. True shows a left arrow; pass an icon name to use another. */
  prefixIcon?: boolean | IconPropsV2['name']
  /** Shows an icon after the link text. True shows an arrow pointing up and right, which suits a link that leaves the app; pass an icon name to use another. */
  suffixIcon?: boolean | IconPropsV2['name']
  /** Makes the link inert: clicks do nothing and it is marked aria-disabled. It still looks like a link apart from the disabled style. */
  disabled?: boolean
  /** Removes the underline that shows on hover. */
  noHoverUnderline?: boolean
}

type LinkProps =
  | ({
      /** Set for a link that leaves the app, such as docs or another site. It renders a plain anchor instead of the router link, so pass href, not to. It does not add target or rel: for a new tab, also pass target="_blank" and rel="noopener noreferrer". */
      external: true
    } & LinkCommonProps &
      ComponentPropsWithoutRef<'a'>)
  | ({
      /** Leave unset for a link inside the app. It renders the router link, so pass to, not href. */
      external?: false
    } & LinkCommonProps &
      LinkBaseProps &
      RefAttributes<HTMLAnchorElement>)

const Link = forwardRef<HTMLAnchorElement, LinkProps>(
  (
    {
      className,
      variant = 'default',
      children,
      prefixIcon,
      suffixIcon,
      noHoverUnderline = false,
      disabled = false,
      size,
      onClick,
      external,
      ...props
    },
    ref
  ) => {
    const { Link: LinkBase } = useRouterContext()
    const LinkComp = external ? 'a' : LinkBase

    const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
      if (disabled) {
        e.preventDefault()
        e.stopPropagation()
      } else {
        onClick?.(e)
      }
    }

    return (
      <LinkComp
        {...(props as any)}
        className={cn(linkVariants({ variant, size, noHoverUnderline }), className)}
        onClick={handleClick}
        data-disabled={disabled}
        aria-disabled={disabled}
        ref={ref}
      >
        {!!prefixIcon && <IconV2 name={typeof prefixIcon === 'string' ? prefixIcon : 'nav-arrow-left'} size="2xs" />}
        {children}
        {!!suffixIcon && <IconV2 name={typeof suffixIcon === 'string' ? suffixIcon : 'arrow-up-right'} size="2xs" />}
      </LinkComp>
    )
  }
)

Link.displayName = 'Link'

export { Link, type LinkProps, type LinkCommonProps }
