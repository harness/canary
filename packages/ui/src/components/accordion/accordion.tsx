import {
  ComponentPropsWithoutRef,
  createContext,
  ElementRef,
  forwardRef,
  PropsWithoutRef,
  ReactNode,
  useContext
} from 'react'

import { Card } from '@components/card'
import { IconPropsV2, IconV2 } from '@components/icon-v2'
import * as AccordionPrimitive from '@radix-ui/react-accordion'
import type { Expect, SameValues } from '@utils/assert-types'
import { cn } from '@utils/cn'
import { cva, VariantProps } from 'class-variance-authority'

const accordionVariants = cva('cn-accordion', {
  variants: {
    size: {
      sm: '',
      md: 'cn-accordion-md'
    },
    variant: {
      default: '',
      card: 'cn-accordion-card'
    }
  },
  defaultVariants: {
    size: 'sm',
    variant: 'default'
  }
})

const accordionTriggerVariants = cva('cn-accordion-trigger', {
  variants: {
    cardSize: {
      default: '',
      sm: 'cn-accordion-trigger-card-sm',
      md: 'cn-accordion-trigger-card-md',
      lg: 'cn-accordion-trigger-card-lg'
    }
  },
  defaultVariants: {
    cardSize: 'default'
  }
})

const accordionContentVariants = cva('cn-accordion-content-container', {
  variants: {
    cardSize: {
      default: '',
      sm: 'cn-accordion-content-container-card-sm',
      md: 'cn-accordion-content-container-card-md',
      lg: 'cn-accordion-content-container-card-lg'
    }
  },
  defaultVariants: {
    cardSize: 'default'
  }
})

/** The visual style of the sections. Use the default unless there is a reason not to. */
type AccordionVariant =
  /** @whenToUse The default. Use it unless there is a reason not to. */
  | 'default'
  /** @whenToUse Not the default. Use it only when the default does not work; otherwise keep the default variant. */
  | 'card'

/** Which side of the trigger the expand indicator sits on. Prefer the right side; it is the default. */
type AccordionIndicatorPosition =
  /** @whenToUse The default and the preferred position. Use it unless there is a reason not to. */
  | 'right'
  /** @whenToUse Not the default. Use it only when the right side is not workable; otherwise keep the indicator on the right. */
  | 'left'

interface AccordionContextType {
  indicatorPosition: 'left' | 'right'
  variant: 'default' | 'card'
  cardSize?: VariantProps<typeof Card.Root>['size']
}
const AccordionContext = createContext<AccordionContextType>({
  indicatorPosition: 'right',
  variant: 'default',
  cardSize: 'md'
})

// Guard: these hand-written unions must list exactly the cva variants. Typecheck fails if they drift.
type _AccordionVariant = Expect<
  SameValues<AccordionVariant, NonNullable<VariantProps<typeof accordionVariants>['variant']>>
>

type AccordionRootProps = ComponentPropsWithoutRef<typeof AccordionPrimitive.Root> &
  VariantProps<typeof accordionVariants> & {
    /** The callback that fires when the state of the accordion changes. */
    onValueChange?: (value: string | string[]) => void
    /** Which side of the trigger the expand indicator sits on. Prefer the right side; it is the default. */
    indicatorPosition?: AccordionIndicatorPosition
    /** The visual style of the sections. Use the default unless there is a reason not to. */
    variant?: AccordionVariant
    cardSize?: VariantProps<typeof Card.Root>['size']
  }
const AccordionRoot = forwardRef<ElementRef<typeof AccordionPrimitive.Root>, AccordionRootProps>(
  (
    {
      size,
      variant = 'default',
      className,
      onValueChange,
      indicatorPosition = 'right',
      children,
      cardSize = 'md',
      ...props
    },
    ref
  ) => {
    return (
      <AccordionPrimitive.Root
        ref={ref}
        {...props}
        className={cn(accordionVariants({ size, variant }), className)}
        onValueChange={onValueChange}
      >
        <AccordionContext.Provider value={{ indicatorPosition, variant, cardSize }}>
          {children}
        </AccordionContext.Provider>
      </AccordionPrimitive.Root>
    )
  }
)
AccordionRoot.displayName = 'AccordionRoot'

type AccordionItemProps = ComponentPropsWithoutRef<typeof AccordionPrimitive.Item>
const AccordionItem = forwardRef<ElementRef<typeof AccordionPrimitive.Item>, AccordionItemProps>(
  ({ className, ...props }, ref) => {
    const { variant, cardSize } = useContext(AccordionContext)

    if (variant === 'card') {
      // Interactive cards disable text selection. Accordion content needs to stay selectable.
      return (
        <Card.Root size={cardSize} interactive={false} className="w-full" wrapperClassname="!p-0">
          <AccordionPrimitive.Item ref={ref} className="w-full" {...props} />
        </Card.Root>
      )
    }

    // fallback: plain accordion-item
    return <AccordionPrimitive.Item ref={ref} className={cn('cn-accordion-item', className)} {...props} />
  }
)
AccordionItem.displayName = 'AccordionItem'

type AccordionTriggerProps = Omit<ComponentPropsWithoutRef<typeof AccordionPrimitive.Trigger>, 'prefix' | 'asChild'> & {
  prefix?: ReactNode
  suffix?: ReactNode
  indicatorProps?: PropsWithoutRef<Omit<IconPropsV2, 'name' | 'fallback'>>
  headerClassName?: string
  clickable?: boolean
}

const AccordionTrigger = forwardRef<ElementRef<typeof AccordionPrimitive.Trigger>, AccordionTriggerProps>(
  ({ className, children, suffix, prefix, indicatorProps, headerClassName, clickable = true, ...props }, ref) => {
    const { indicatorPosition, variant, cardSize } = useContext(AccordionContext)

    const indicator = (
      <IconV2
        name="nav-arrow-down"
        size="xs"
        {...indicatorProps}
        className={cn('cn-accordion-trigger-indicator pointer-events-none', indicatorProps?.className)}
      />
    )

    return (
      <AccordionPrimitive.Header className={cn('cn-accordion-item-header relative', headerClassName)}>
        {clickable && <AccordionPrimitive.Trigger ref={ref} {...props} className="absolute inset-0 z-0" />}

        <div
          className={cn(accordionTriggerVariants({ cardSize: variant === 'card' ? cardSize : 'default' }), className)}
        >
          {indicatorPosition === 'left' && indicator}

          {!!prefix && <span className="cn-accordion-trigger-prefix">{prefix}</span>}
          <span className="cn-accordion-trigger-text">{children}</span>
          {!!suffix && <span className="cn-accordion-trigger-suffix">{suffix}</span>}

          {indicatorPosition === 'right' && indicator}
        </div>
      </AccordionPrimitive.Header>
    )
  }
)
AccordionTrigger.displayName = AccordionPrimitive.Trigger.displayName

type AccordionContentProps = ComponentPropsWithoutRef<typeof AccordionPrimitive.Content> & {
  containerClassName?: string
}

const AccordionContent = forwardRef<ElementRef<typeof AccordionPrimitive.Content>, AccordionContentProps>(
  ({ className, children, containerClassName, ...props }, ref) => {
    const { cardSize, variant } = useContext(AccordionContext)
    return (
      <AccordionPrimitive.Content
        ref={ref}
        className={cn(
          accordionContentVariants({ cardSize: variant === 'card' ? cardSize : 'default' }),
          containerClassName
        )}
        {...props}
      >
        <div className={cn('cn-accordion-content', className)}>{children}</div>
      </AccordionPrimitive.Content>
    )
  }
)
AccordionContent.displayName = AccordionPrimitive.Content.displayName

const Accordion = {
  Root: AccordionRoot,
  Item: AccordionItem,
  Trigger: AccordionTrigger,
  Content: AccordionContent
}

export { Accordion, AccordionRootProps, AccordionItemProps, AccordionTriggerProps, AccordionContentProps }
