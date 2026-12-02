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

/** Whether one section or several can be open at once. Required. */
type AccordionType =
  /** @whenToUse One section open at a time, when the workflow needs focused interaction. */
  | 'single'
  /** @whenToUse Several sections open at once, when people benefit from referencing related content. */
  | 'multiple'

/** Size of the trigger and content text and spacing. The default is sm. */
type AccordionSize =
  /** @whenToUse The default. */
  | 'sm'
  /** @whenToUse Only when the sections need more room. */
  | 'md'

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

type _AccordionSize = Expect<SameValues<AccordionSize, NonNullable<VariantProps<typeof accordionVariants>['size']>>>

type AccordionRootProps = ComponentPropsWithoutRef<typeof AccordionPrimitive.Root> &
  Omit<VariantProps<typeof accordionVariants>, 'size' | 'variant'> & {
    type: AccordionType
    /** Values of the sections open on first render, for an uncontrolled accordion. A string for single, an array for multiple. */
    defaultValue?: string | string[]
    /** Values of the open sections, for a controlled accordion. Pair it with onValueChange. A string for single, an array for multiple. */
    value?: string | string[]
    /** Size of the trigger and content text and spacing. The default is sm. */
    size?: AccordionSize | null
    /** Do not use. Use the component's own props; if they can't do it, report the gap to the design system team. */
    className?: string
    /** The callback that fires when the state of the accordion changes. */
    onValueChange?: (value: string | string[]) => void
    /** Which side of the trigger the expand indicator sits on. Prefer the right side; it is the default. */
    indicatorPosition?: AccordionIndicatorPosition
    /** The visual style of the sections. Use the default unless there is a reason not to. */
    variant?: AccordionVariant
    /** Padding of each section. Only applies when variant is card. */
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

type AccordionItemProps = ComponentPropsWithoutRef<typeof AccordionPrimitive.Item> & {
  /** Unique key for this item within its accordion, such as "details" or the entity's id. Must differ from sibling items. */
  value: string
  /** Do not use. Use the component's own props; if they can't do it, report the gap to the design system team. */
  className?: string
}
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
  /** Do not use. Use the component's own props; if they can't do it, report the gap to the design system team. */
  className?: string
  /** Content before the title, such as an icon. */
  prefix?: ReactNode
  /** Content after the title and before the expand arrow, such as a badge or count. */
  suffix?: ReactNode
  /** Icon props for the expand arrow. The default arrow is right for almost all cases. */
  indicatorProps?: PropsWithoutRef<Omit<IconPropsV2, 'name' | 'fallback'>>
  /** Do not use. Use the component's own props; if they can't do it, report the gap to the design system team. */
  headerClassName?: string
  /** Defaults to true. Set false only when the row must not toggle on click; it then cannot be opened by keyboard either. */
  clickable?: boolean
  /** Stops this section from being opened or closed. To disable every section, set disabled on Accordion.Root instead. */
  disabled?: boolean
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
  /** Do not use. Use the component's own props; if they can't do it, report the gap to the design system team. */
  className?: string
  /** Do not use. Use the component's own props; if they can't do it, report the gap to the design system team. */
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
