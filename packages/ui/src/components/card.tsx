import { Children, forwardRef, HTMLAttributes, ImgHTMLAttributes, isValidElement, ReactNode } from 'react'

import { cn } from '@utils/cn'
import { cva, type VariantProps } from 'class-variance-authority'

const cardVariants = cva('cn-card', {
  variants: {
    size: {
      sm: 'cn-card-sm',
      md: 'cn-card-md',
      lg: 'cn-card-lg'
    },
    orientation: {
      vertical: 'cn-card-vertical',
      horizontal: 'cn-card-horizontal'
    },
    position: {
      start: 'cn-card-position-start',
      end: 'cn-card-position-end'
    },
    selected: {
      true: 'cn-card-selected',
      false: ''
    },
    disabled: {
      true: 'cn-card-disabled',
      false: ''
    },
    interactive: {
      true: 'cn-card-interactive',
      false: ''
    }
  },
  defaultVariants: {
    size: 'md',
    orientation: 'vertical',
    position: 'start',
    selected: false,
    disabled: false
  }
})

export interface CardRootProps extends HTMLAttributes<HTMLDivElement>, VariantProps<typeof cardVariants> {
  /** A Card.Title, Card.Content and optionally one Card.Image. Only the first Card.Image is used, and it is placed outside the padded content area. */
  children: ReactNode
  /** Do not use. Use the component's own props; if they can't do it, report the gap to the design system team. */
  wrapperClassname?: string
  /** Do not use. Use the component's own props; if they can't do it, report the gap to the design system team. */
  className?: string
  /** Padding and corner radius. sm, md or lg. Defaults to md. Use md unless space forces smaller. */
  size?: VariantProps<typeof cardVariants>['size']
  /** vertical stacks the image and text. horizontal puts them side by side. Defaults to vertical. */
  orientation?: VariantProps<typeof cardVariants>['orientation']
  /** Which side the image sits on: start is above or left, end is below or right. Defaults to start. Does nothing without a Card.Image. */
  position?: VariantProps<typeof cardVariants>['position']
  /** Shows the card as chosen, with a brand border and tint. It is styling only, so also set the state your own handler tracks. Defaults to false. */
  selected?: VariantProps<typeof cardVariants>['selected']
  /** Dims the card and shows a not-allowed cursor. It is styling only and does not block clicks, so also guard your handlers. Defaults to false. */
  disabled?: VariantProps<typeof cardVariants>['disabled']
  /** Highlights the border on hover and stops text selection, so the whole card reads as clickable. Defaults to true. Set false for a card that is not clickable. */
  interactive?: VariantProps<typeof cardVariants>['interactive']
}

/**
 * A bordered container for one item, with an optional image, a title and some content.
 * @whenToUse A clickable summary of one item, such as a template or a service.
 * @whenToNotUse Choosing between options, use CardSelect. A plain grouping of fields or sections, use a layout component.
 */
const CardRoot = forwardRef<HTMLDivElement, CardRootProps>(
  (
    {
      className,
      size = 'md',
      selected = false,
      disabled = false,
      interactive = true,
      orientation = 'vertical',
      position = 'start',
      children,
      wrapperClassname,
      ...props
    },
    ref
  ) => {
    const { imageContent, otherContent } = Children.toArray(children).reduce<{
      imageContent: ReactNode | null
      otherContent: ReactNode[]
    }>(
      (acc, child) => {
        if (isValidElement(child) && child.type === CardImage) {
          if (!acc.imageContent) acc.imageContent = child
        } else {
          acc.otherContent.push(child)
        }
        return acc
      },
      { imageContent: null, otherContent: [] }
    )

    return (
      <div
        ref={ref}
        className={cn(
          cardVariants({
            size,
            orientation,
            position,
            selected,
            disabled,
            interactive
          }),
          className
        )}
        {...props}
      >
        {imageContent}
        <div className={cn('cn-card-content-wrapper', wrapperClassname)}>{otherContent}</div>
      </div>
    )
  }
)
CardRoot.displayName = 'CardRoot'

interface CardTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  /** The title text. */
  children?: ReactNode
  /** Do not use. Use the component's own props; if they can't do it, report the gap to the design system team. */
  className?: string
  /** The heading level to render. Defaults to h3. Pick the level that fits the page outline, not the look. */
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
}
/**
 * The card's heading.
 * @whenToUse Once per card, first.
 */
const CardTitle = forwardRef<HTMLHeadingElement, CardTitleProps>(
  ({ className, children, as: Tag = 'h3', ...props }, ref) => (
    <Tag ref={ref} className={cn('cn-card-title', className)} {...props}>
      {children}
    </Tag>
  )
)
CardTitle.displayName = 'CardTitle'

interface CardContentProps extends HTMLAttributes<HTMLDivElement> {
  /** The supporting text under the title. */
  children?: ReactNode
  /** Do not use. Use the component's own props; if they can't do it, report the gap to the design system team. */
  className?: string
}

/**
 * The card's supporting text, shown under the title.
 * @whenToUse A short description of the item.
 */
const CardContent = forwardRef<HTMLDivElement, CardContentProps>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('cn-card-content', className)} {...props} />
))
CardContent.displayName = 'CardContent'

interface CardImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  /** Do not use. Use the component's own props; if they can't do it, report the gap to the design system team. */
  className?: string
  /** Image width, in pixels or as a CSS size. Leave it out to use the card's default image width. */
  width?: number | string
  /** Image height, in pixels or as a CSS size. Leave it out to use the card's default image height. */
  height?: number | string
}

/**
 * The card's picture. Card.Root moves it outside the padded content area.
 * @whenToUse A thumbnail or preview of the item. Pass alt text.
 */
const CardImage = forwardRef<HTMLImageElement, CardImageProps>(({ className, width, height, ...props }, ref) => (
  <img
    ref={ref}
    alt={props.alt}
    className={cn('cn-card-image', className)}
    style={{
      width: typeof width === 'number' ? `${width}px` : width,
      height: typeof height === 'number' ? `${height}px` : height
    }}
    {...props}
  />
))
CardImage.displayName = 'CardImage'

const Card = {
  Root: CardRoot,
  Title: CardTitle,
  Content: CardContent,
  Image: CardImage
}

export { Card, cardVariants }
