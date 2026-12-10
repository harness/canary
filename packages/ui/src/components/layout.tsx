import { ElementType, forwardRef, HTMLAttributes, ReactNode } from 'react'

import type { Expect, SameValues } from '@utils/assert-types'
import { cn } from '@utils/cn'
import { cva, type VariantProps } from 'class-variance-authority'

const gridVariants = cva('grid', {
  variants: {
    align: {
      start: 'items-start',
      center: 'items-center',
      end: 'items-end',
      baseline: 'items-baseline',
      stretch: 'items-stretch'
    },
    justify: {
      start: 'justify-start',
      center: 'justify-center',
      end: 'justify-end',
      between: 'justify-between'
    }
  }
})

const flexVariants = cva('flex', {
  variants: {
    direction: {
      row: 'flex-row',
      column: 'flex-col',
      'row-reverse': 'flex-row-reverse',
      'column-reverse': 'flex-col-reverse'
    },
    align: {
      start: 'items-start',
      center: 'items-center',
      end: 'items-end',
      baseline: 'items-baseline',
      stretch: 'items-stretch'
    },
    justify: {
      start: 'justify-start',
      center: 'justify-center',
      end: 'justify-end',
      between: 'justify-between'
    },
    wrap: {
      nowrap: 'flex-nowrap',
      wrap: 'flex-wrap',
      'wrap-reverse': 'flex-wrap-reverse'
    },
    grow: {
      true: 'flex-grow',
      false: 'flex-grow-0'
    }
  },
  defaultVariants: {
    direction: 'row'
  }
})

const gapVariants = cva('', {
  variants: {
    gap: {
      none: 'gap-0',
      '4xs': 'gap-cn-4xs',
      '3xs': 'gap-cn-3xs',
      '2xs': 'gap-cn-2xs',
      xs: 'gap-cn-xs',
      sm: 'gap-cn-sm',
      md: 'gap-cn-md',
      lg: 'gap-cn-lg',
      xl: 'gap-cn-xl',
      '2xl': 'gap-cn-2xl',
      '3xl': 'gap-cn-3xl',
      '4xl': 'gap-cn-4xl'
    },
    gapX: {
      none: 'gap-x-0',
      '4xs': 'gap-x-cn-4xs',
      '3xs': 'gap-x-cn-3xs',
      '2xs': 'gap-x-cn-2xs',
      xs: 'gap-x-cn-xs',
      sm: 'gap-x-cn-sm',
      md: 'gap-x-cn-md',
      lg: 'gap-x-cn-lg',
      xl: 'gap-x-cn-xl',
      '2xl': 'gap-x-cn-2xl',
      '3xl': 'gap-x-cn-3xl',
      '4xl': 'gap-x-cn-4xl'
    },
    gapY: {
      none: 'gap-y-0',
      '4xs': 'gap-y-cn-4xs',
      '3xs': 'gap-y-cn-3xs',
      '2xs': 'gap-y-cn-2xs',
      xs: 'gap-y-cn-xs',
      sm: 'gap-y-cn-sm',
      md: 'gap-y-cn-md',
      lg: 'gap-y-cn-lg',
      xl: 'gap-y-cn-xl',
      '2xl': 'gap-y-cn-2xl',
      '3xl': 'gap-y-cn-3xl',
      '4xl': 'gap-y-cn-4xl'
    }
  }
})

/**
 * GapSize defines the available sizes for gaps in the layout.
 *
 * | Size | CSS Variable |
 * |------|--------------|
 * | none | No gap |
 * | 4xs  | var(--cn-spacing-half) |
 * | 3xs  | var(--cn-spacing-1) |
 * | 2xs  | var(--cn-spacing-1-half) |
 * | xs   | var(--cn-spacing-2) |
 * | sm   | var(--cn-spacing-3) |
 * | md   | var(--cn-spacing-4) |
 * | lg   | var(--cn-spacing-5) |
 * | xl   | var(--cn-spacing-6) |
 * | 2xl  | var(--cn-spacing-8) |
 * | 3xl  | var(--cn-spacing-10) |
 * | 4xl  | var(--cn-spacing-20) |
 */
export type GapSize = 'none' | '4xs' | '3xs' | '2xs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl'

/** Flow direction of Layout.Flex. */
export type LayoutDirection =
  /** @whenToNotUse Use Layout.Horizontal instead. Flex row has no default gap. */
  | 'row'
  /** @whenToNotUse Use Layout.Vertical instead. Flex column has no default gap. */
  | 'column'
  /** @whenToUse A reversed row. The reason to use Layout.Flex. */
  | 'row-reverse'
  /** @whenToUse A reversed column. The reason to use Layout.Flex. */
  | 'column-reverse'

/** Cross-axis alignment, on Flex and Grid. */
export type LayoutAlign = 'start' | 'center' | 'end' | 'baseline' | 'stretch'

/** Main-axis distribution, on Flex and Grid. */
export type LayoutJustify = 'start' | 'center' | 'end' | 'between'

/** Wrapping for Layout.Flex, Horizontal and Vertical. */
export type LayoutWrap = 'nowrap' | 'wrap' | 'wrap-reverse'

// Guard: these hand-written unions must list exactly the cva variants. Typecheck fails if they drift.
type _LayoutDirection = Expect<SameValues<LayoutDirection, NonNullable<VariantProps<typeof flexVariants>['direction']>>>
type _LayoutAlign = Expect<SameValues<LayoutAlign, NonNullable<VariantProps<typeof flexVariants>['align']>>>
type _LayoutJustify = Expect<SameValues<LayoutJustify, NonNullable<VariantProps<typeof flexVariants>['justify']>>>
type _LayoutWrap = Expect<SameValues<LayoutWrap, NonNullable<VariantProps<typeof flexVariants>['wrap']>>>

interface LayoutProps {
  /** The elements being arranged. */
  children?: ReactNode
  /** Positioning, sizing and overflow only. Layout emits none of these. Never a gap. */
  className?: string
  /**
   * Space between children on both axes. Horizontal and Vertical default to md. Flex and Grid default to none, so always pass it. Use gap or gapX/gapY, never both. Don't put a gap in className.
   *
   * `none` is flush on purpose. Pass it explicitly on Flex and Grid so the intent is visible.
   */
  gap?: GapSize
  /**
   * Horizontal gap only. Use instead of gap, never with it.
   *
   * `none` is flush on purpose. Pass it explicitly on Flex and Grid so the intent is visible.
   */
  gapX?: GapSize
  /**
   * Vertical gap only. Use instead of gap, never with it. Required on a wrapping row.
   *
   * `none` is flush on purpose. Pass it explicitly on Flex and Grid so the intent is visible.
   */
  gapY?: GapSize
  /**
   * The element to render, such as 'section' or 'ul', or a component.
   * @default 'div'
   */
  as?: ElementType
}

interface FlexProps extends LayoutProps, HTMLAttributes<HTMLDivElement> {
  /**
   * Flow direction. Layout.Flex only. Use Horizontal or Vertical unless you need a reversed direction.
   * @default 'row'
   */
  direction?: LayoutDirection | null
  /** Cross-axis alignment, on Flex and Grid. Pass center on a row of mixed-height items, such as a label beside a control. */
  align?: LayoutAlign | null
  /** Main-axis distribution, on Flex and Grid. Use between to push two groups apart in a toolbar. */
  justify?: LayoutJustify | null
  /** Wrapping. Layout.Flex, Horizontal and Vertical only. A wrapping row also needs gapY, or the wrapped lines touch. */
  wrap?: LayoutWrap | null
  /** Lets the container fill remaining space. Layout.Flex, Horizontal and Vertical only. */
  grow?: boolean
}

interface GridProps extends LayoutProps, HTMLAttributes<HTMLDivElement> {
  /** Cross-axis alignment, on Flex and Grid. Pass center on a row of mixed-height items, such as a label beside a control. */
  align?: LayoutAlign | null
  /** Main-axis distribution, on Flex and Grid. Use between to push two groups apart in a toolbar. */
  justify?: LayoutJustify | null
  /**
   * Grid column template. Layout.Grid only. A number gives that many equal columns. For a string, use rem or fr, not px. For a responsive gallery use repeat(auto-fit, minmax(16rem, 1fr)).
   */
  columns?: string | number
  /** Grid row template. Layout.Grid only. Same rules as columns. */
  rows?: string | number
  /** Grid auto-flow. Layout.Grid only. */
  flow?: 'row' | 'column' | 'dense' | 'row dense' | 'column dense'
}

const Flex = forwardRef<HTMLDivElement, FlexProps>(
  (
    { children, className, direction, align, justify, gap, gapX, gapY, wrap, grow, as: Comp = 'div', ...props },
    ref
  ) => {
    return (
      <Comp
        ref={ref}
        className={cn(
          flexVariants({ direction, align, justify, wrap, grow }),
          gapVariants({ gap, gapX, gapY }),
          className
        )}
        {...props}
      >
        {children}
      </Comp>
    )
  }
)
Flex.displayName = 'LayoutFlex'

const Grid = forwardRef<HTMLDivElement, GridProps>(
  (
    { children, className, columns, rows, flow, align, justify, gap, gapX, gapY, as: Comp = 'div', style, ...props },
    ref
  ) => {
    return (
      <Comp
        ref={ref}
        className={cn(gridVariants({ align, justify }), gapVariants({ gap, gapX, gapY }), className)}
        // We need to use inline styles here instead of Tailwind classes because:
        // 1. Tailwind's compiler processes classes at build time and drops runtime references
        // 2. Dynamic values (like user-provided columns/rows) can't be properly handled by Tailwind
        // 3. This approach ensures consistent rendering regardless of what values are passed at runtime
        style={{
          ...style,
          gridTemplateColumns: typeof columns === 'number' ? `repeat(${columns}, minmax(0, 1fr))` : columns,
          gridTemplateRows: typeof rows === 'number' ? `repeat(${rows}, minmax(0, auto))` : rows,
          gridAutoFlow: flow
        }}
        {...props}
      >
        {children}
      </Comp>
    )
  }
)
Grid.displayName = 'LayoutGrid'

interface HorizontalProps extends Omit<FlexProps, 'direction'> {}

const Horizontal = forwardRef<HTMLDivElement, HorizontalProps & HTMLAttributes<HTMLDivElement>>(
  ({ children, className, gap = 'md', ...props }, ref) => {
    return (
      <Flex ref={ref} direction="row" className={className} gap={gap} {...props}>
        {children}
      </Flex>
    )
  }
)
Horizontal.displayName = 'LayoutHorizontal'

interface VerticalProps extends Omit<FlexProps, 'direction'> {}

const Vertical = forwardRef<HTMLDivElement, VerticalProps & HTMLAttributes<HTMLDivElement>>(
  ({ children, className, gap = 'md', ...props }, ref) => {
    return (
      <Flex ref={ref} direction="column" className={className} gap={gap} {...props}>
        {children}
      </Flex>
    )
  }
)
Vertical.displayName = 'LayoutVertical'

export const Layout = {
  Grid,
  Flex,
  Horizontal,
  Vertical
}

export type { FlexProps, GridProps }
