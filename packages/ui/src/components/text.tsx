import { ComponentProps, ElementType, forwardRef, ReactElement, Ref, useEffect, useRef, useState } from 'react'

import { useMergeRefs, wrapConditionalObjectElement } from '@/utils'
import { Slot } from '@radix-ui/react-slot'
import type { Expect, SameValues } from '@utils/assert-types'
import { cn } from '@utils/cn'
import { cva, VariantProps } from 'class-variance-authority'

type TextElement =
  | 'div'
  | 'p'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'h5'
  | 'h6'
  | 'span'
  | 'label'
  | 'legend'
  | 'caption'
  | 'figcaption'
  | 'blockquote'
  | 'pre'
  | 'kbd'
  | 'var'
  | 'code'
  | 'samp'
  | 'cite'
  | 'time'
  | 'address'
  | 'strong'
  | 'abbr'
  | 'em'
  | 'li'
  | 'dt'
  | 'dd'
  | 'del'
  | 'ins'

export const typographyVariantConfig = {
  'heading-hero': 'font-heading-hero',
  'heading-section': 'font-heading-section',
  'heading-default': 'font-heading-default',
  'heading-subsection': 'font-heading-subsection',
  'heading-base': 'font-heading-base',
  'heading-small': 'font-heading-small',
  'body-normal': 'font-body-normal',
  'body-single-line-normal': 'font-body-single-line-normal',
  'body-strong': 'font-body-strong',
  'body-single-line-strong': 'font-body-single-line-strong',
  'body-code': 'font-body-code',
  'body-code-strong': 'font-body-code-strong',
  'caption-normal': 'font-caption-normal',
  'caption-strong': 'font-caption-strong',
  'caption-code': 'font-caption-code',
  'caption-code-strong': 'font-caption-code-strong',
  'caption-single-line-normal': 'font-caption-single-line-normal'
}

export const textVariants = cva('', {
  variants: {
    variant: typographyVariantConfig,
    align: {
      left: 'text-left',
      center: 'text-center',
      right: 'text-right'
    },
    truncate: {
      true: 'truncate'
    },
    color: {
      inherit: 'text-inherit',
      'foreground-1': 'text-cn-1',
      'foreground-2': 'text-cn-2',
      'foreground-3': 'text-cn-3',
      'foreground-4': 'text-cn-4',
      disabled: 'text-cn-disabled',
      success: 'text-cn-success',
      warning: 'text-cn-warning',
      merged: 'text-cn-merged',
      danger: 'text-cn-danger',
      brand: 'text-cn-brand'
    },
    lineClamp: {
      default: '',
      1: 'line-clamp-1',
      2: 'line-clamp-2',
      3: 'line-clamp-3',
      4: 'line-clamp-4',
      5: 'line-clamp-5',
      6: 'line-clamp-6'
    },
    wrap: {
      wrap: 'text-wrap',
      nowrap: 'text-nowrap',
      pretty: 'text-pretty',
      balance: 'text-balance'
    }
  },
  defaultVariants: {
    variant: 'body-normal',
    color: 'foreground-2',
    truncate: false
  }
})

type TextVariant = Exclude<VariantProps<typeof textVariants>['variant'], undefined | null>

const textVariantToElement: Record<
  TextVariant,
  { element: TextElement; color: VariantProps<typeof textVariants>['color'] }
> = {
  'heading-hero': { element: 'p', color: 'foreground-1' },
  'heading-section': { element: 'p', color: 'foreground-1' },
  'heading-default': { element: 'p', color: 'foreground-1' },
  'heading-subsection': { element: 'p', color: 'foreground-1' },
  'heading-base': { element: 'p', color: 'foreground-1' },
  'heading-small': { element: 'p', color: 'foreground-1' },
  'body-normal': { element: 'p', color: 'foreground-2' },
  'body-single-line-normal': { element: 'p', color: 'foreground-2' },
  'body-strong': { element: 'p', color: 'foreground-2' },
  'body-single-line-strong': { element: 'p', color: 'foreground-2' },
  'body-code': { element: 'pre', color: 'foreground-2' },
  'body-code-strong': { element: 'pre', color: 'foreground-2' },
  'caption-code': { element: 'span', color: 'foreground-2' },
  'caption-code-strong': { element: 'span', color: 'foreground-2' },
  'caption-normal': { element: 'span', color: 'foreground-2' },
  'caption-strong': { element: 'span', color: 'foreground-2' },
  'caption-single-line-normal': { element: 'span', color: 'foreground-2' }
}

const getTextNode = ({ as, variant = 'body-normal', asChild }: Pick<TextProps, 'as' | 'asChild' | 'variant'>) => {
  if (asChild) return Slot

  if (as) return as

  if (textVariantToElement[variant ?? 'body-normal']) {
    return textVariantToElement[variant ?? 'body-normal'].element
  }

  return 'span' as ElementType
}

/**
 * Text color from the foreground hierarchy. Emphasis, not decoration. Defaults to foreground-2, except heading variants, which default to foreground-1.
 */
type TextColor =
  /** @whenToUse Text sits inside a coloured container and must take its color. */
  | 'inherit'
  /** @whenToUse Headings and maximum-emphasis text. Default for heading variants. */
  | 'foreground-1'
  /** @whenToUse Body text. Default for non-heading variants. */
  | 'foreground-2'
  /** @whenToUse Secondary text, metadata and timestamps. The usual choice for supporting copy. */
  | 'foreground-3'
  /**
   * @whenToUse Lowest-emphasis supporting text only.
   * @whenToNotUse Required information: confirm contrast first.
   */
  | 'foreground-4'
  /**
   * @whenToUse Text inside a disabled control.
   * @whenToNotUse Anything that is not a disabled control.
   */
  | 'disabled'
  /**
   * @whenToUse Text that reports a good outcome, paired with words or an icon.
   * @whenToNotUse Emphasis or branding. For a label, use Tag or StatusBadge.
   */
  | 'success'
  /**
   * @whenToUse Text that reports a warning, paired with words or an icon.
   * @whenToNotUse Emphasis or branding. For a label, use Tag or StatusBadge.
   */
  | 'warning'
  | 'merged'
  /**
   * @whenToUse Text that reports a failure or error, paired with words or an icon.
   * @whenToNotUse Emphasis or branding. For a label, use Tag or StatusBadge.
   */
  | 'danger'
  | 'brand'

/**
 * Type style. Always a named variant: never compose type from text, font and leading classes. Defaults to body-normal.
 */
type TextVariantName =
  /** @whenToUse The largest title. At most one per page. */
  | 'heading-hero'
  /** @whenToUse A page or major section title. */
  | 'heading-section'
  | 'heading-default'
  /** @whenToUse A subsection or card title. The most used heading. */
  | 'heading-subsection'
  /** @whenToUse A smaller heading below subsection. */
  | 'heading-base'
  /** @whenToUse The smallest heading. */
  | 'heading-small'
  /** @whenToUse Default body copy: paragraphs and descriptions. */
  | 'body-normal'
  /**
   * @whenToUse Body text that must not wrap: table cells, labels, chips.
   * @whenToNotUse Text that should wrap. Use body-normal.
   */
  | 'body-single-line-normal'
  /** @whenToUse Emphasis within body copy, or a small title in a dense layout. */
  | 'body-strong'
  /**
   * @whenToUse Strong body text that must not wrap.
   * @whenToNotUse Text that should wrap. Use body-strong.
   */
  | 'body-single-line-strong'
  /** @whenToUse Code, IDs, hashes and log output in the monospace family. Renders as pre. */
  | 'body-code'
  | 'body-code-strong'
  /** @whenToUse Metadata, timestamps and secondary information. The most used variant. */
  | 'caption-normal'
  /** @whenToUse A caption that needs emphasis, such as a small label. */
  | 'caption-strong'
  | 'caption-code'
  | 'caption-code-strong'
  /**
   * @whenToUse A caption that must not wrap.
   * @whenToNotUse Text that should wrap. Use caption-normal.
   */
  | 'caption-single-line-normal'

/**
 * Horizontal text alignment. Not set by default, so the element's natural alignment applies.
 */
type TextAlign =
  /** @whenToUse Left-align text inside a centred or right-aligned parent. */
  | 'left'
  /**
   * @whenToUse Short centred copy such as an empty state.
   * @whenToNotUse Long paragraphs: centred long text is hard to read.
   */
  | 'center'
  /** @whenToUse Numeric or trailing cell content. */
  | 'right'

/**
 * Clamp to a number of lines with an ellipsis. Wins over truncate. Sets a native title with the full text unless you pass your own.
 */
type TextLineClamp =
  | 'default'
  /** @whenToUse Clamp to one line. */
  | 1
  /** @whenToUse Clamp to two lines. */
  | 2
  /** @whenToUse Clamp to three lines. */
  | 3
  /** @whenToUse Clamp to four lines. */
  | 4
  /** @whenToUse Clamp to five lines. */
  | 5
  /** @whenToUse Clamp to six lines. */
  | 6

/**
 * How text wraps. Prefer a -single-line- variant over nowrap.
 */
type TextWrap =
  /** @whenToUse Normal wrapping. */
  | 'wrap'
  /**
   * @whenToUse Rarely.
   * @whenToNotUse A wrapping variant that must stay on one line. Use a -single-line- variant.
   */
  | 'nowrap'
  /** @whenToUse Long body copy, to avoid a lone last word. */
  | 'pretty'
  /** @whenToUse Short multi-line headings, to even out the lines. */
  | 'balance'

// Guard: these hand-written unions must list exactly the cva variants. Typecheck fails if they drift.
type _TextColor = Expect<SameValues<TextColor, NonNullable<VariantProps<typeof textVariants>['color']>>>
type _TextVariantName = Expect<SameValues<TextVariantName, NonNullable<VariantProps<typeof textVariants>['variant']>>>
type _TextAlign = Expect<SameValues<TextAlign, NonNullable<VariantProps<typeof textVariants>['align']>>>
type _TextLineClamp = Expect<SameValues<TextLineClamp, NonNullable<VariantProps<typeof textVariants>['lineClamp']>>>
type _TextWrap = Expect<SameValues<TextWrap, NonNullable<VariantProps<typeof textVariants>['wrap']>>>

type TextProps<E extends TextElement = 'span'> = Omit<ComponentProps<E>, 'color'> &
  Omit<VariantProps<typeof textVariants>, 'variant' | 'align' | 'truncate' | 'color' | 'lineClamp' | 'wrap'> & {
    /** Type style. Always a named variant: never compose type from text, font and leading classes. Defaults to body-normal. */
    variant?: TextVariantName | null
    /** Horizontal text alignment. Not set by default, so the element's natural alignment applies. */
    align?: TextAlign | null
    /**
     * Single line with an ellipsis. Ignored when lineClamp is set. Sets a native title with the full text unless you pass your own. Pair with a tooltip so the full text stays recoverable.
     */
    truncate?: boolean | null
    /** Text color from the foreground hierarchy. Emphasis, not decoration. Defaults to foreground-2, except heading variants, which default to foreground-1. */
    color?: TextColor | null
    /** Clamp to a number of lines with an ellipsis. Wins over truncate. Sets a native title with the full text unless you pass your own. */
    lineClamp?: TextLineClamp | null
    /** How text wraps. Prefer a -single-line- variant over nowrap. */
    wrap?: TextWrap | null
    /**
     * Changes the rendered HTML element to match what the content is. Use h1 to h6 for real headings, since the default element is not a heading tag. Changes meaning, not appearance.
     *
     * @whenToUse h1: a page's single top-level heading. h2: a major section heading. h3: a subsection heading. h4: a sub-subsection heading. h5: a fifth-level heading. h6: a sixth-level heading. span: default for caption variants and inline text.
     */
    as?: TextElement
    /**
     * Render the child element instead of a new one, merging props. Only for wrapping an existing element such as a link.
     */
    asChild?: boolean
  }

type TextComponent = <E extends TextElement = 'span'>(
  props: TextProps<E> & { ref?: Ref<HTMLElement> }
) => ReactElement | null

const TextWithRef = forwardRef<HTMLElement, TextProps>(
  (
    {
      className,
      children,
      truncate = false,
      lineClamp,
      variant = 'body-normal',
      asChild,
      align,
      color: _color,
      wrap,
      as,
      title,
      ...props
    },
    ref
  ) => {
    const [titleText, setTitleText] = useState('')
    const elementRef = useRef<HTMLElement | null>(null)

    const Comp = getTextNode({ as, variant, asChild })
    const isHeading = !as && !!variant?.startsWith('heading')

    /**
     * To prevent breaking Text component when a wrong variant is passed.
     *
     * Some variants are removed and those changes might not get updated in all places.
     * In that case, we fallback to the default variant.
     */
    const fallback = textVariantToElement[variant ?? 'body-normal'] ?? textVariantToElement['body-normal']
    const color = _color ?? fallback.color

    useEffect(() => {
      if (elementRef.current && (truncate || lineClamp)) {
        setTitleText(elementRef.current.innerText || '')
      }
    }, [children, truncate, lineClamp])

    const compRef = useMergeRefs<HTMLElement>([elementRef, ref])

    const isTruncated = lineClamp ? false : truncate

    return (
      <Comp
        ref={compRef}
        className={cn(textVariants({ variant, align, color, truncate: isTruncated, lineClamp, wrap }), className)}
        {...props}
        {...wrapConditionalObjectElement({ role: 'heading' }, isHeading)}
        {...wrapConditionalObjectElement({ title: title || titleText }, !!isTruncated || !!lineClamp)}
      >
        {children}
      </Comp>
    )
  }
)

TextWithRef.displayName = 'Text'
const Text = TextWithRef as unknown as TextComponent

export { Text, type TextProps }
