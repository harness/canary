import { ButtonHTMLAttributes, forwardRef, Fragment, useCallback, useState } from 'react'

import { Tooltip, TooltipProps } from '@components/tooltip'
import { Slot } from '@radix-ui/react-slot'
import type { Expect, SameValues } from '@utils/assert-types'
import { cn } from '@utils/cn'
import { filterChildrenByDisplayNames, isPromise } from '@utils/utils'
import { cva, type VariantProps } from 'class-variance-authority'
import isEmpty from 'lodash-es/isEmpty'
import omit from 'lodash-es/omit'

import { IconV2, IconV2DisplayName } from './icon-v2'

const buttonVariants = cva('cn-button', {
  variants: {
    /**
     * Emphasis level of the action. Pick by the action's standing in the view, not decoration. Prefer primary, then outline, then secondary.
     */
    variant: {
      /** @whenToUse The one action the view exists for. Only one per view or dialog. */
      primary: 'cn-button-primary',
      /**
       * @whenToUse An alternative where outline genuinely cannot be used.
       * @whenToNotUse As a default second button. Reach for outline first.
       */
      secondary: 'cn-button-secondary',
      /** @whenToUse A real alternative beside the primary, such as Cancel. */
      outline: 'cn-button-outline',
      /**
       * @whenToUse An action initiated by or handing off to AI.
       * @whenToNotUse With a theme. It takes none.
       */
      ai: 'cn-button-ai',
      /**
       * @whenToUse The outlined call to action on PLG and growth surfaces.
       * @whenToNotUse Outside growth surfaces, or with a theme. It takes none.
       */
      'plg-outline': 'cn-button-plg-outline',
      /**
       * @whenToUse The filled call to action on PLG and growth surfaces.
       * @whenToNotUse Outside growth surfaces, or with a theme. It takes none.
       */
      'plg-primary': 'cn-button-plg-primary',
      /** @whenToUse Quiet actions in a toolbar, table row or card header. */
      ghost: 'cn-button-ghost',
      /**
       * @whenToUse An action that must read as inline text.
       * @whenToNotUse For navigation, use Link. Takes no theme.
       */
      link: 'cn-button-link',
      /**
       * @whenToUse Button behaviour with no chrome at all.
       * @whenToNotUse With a theme. It takes none.
       */
      transparent: 'cn-button-transparent'
    },
    /** Height, padding and gap. 2xs and 3xs always render icon-only and drop any text child, so pass aria-label. */
    size: {
      /** @whenToUse The default. Use it unless space forces smaller. */
      md: '',
      /**
       * @whenToUse Only when space forces it.
       * @whenToNotUse As a default. Prefer md.
       */
      sm: 'cn-button-sm',
      /**
       * @whenToUse Only when space forces it.
       * @whenToNotUse As a default. Prefer md.
       */
      xs: 'cn-button-xs',
      /**
       * @whenToUse Very tight spaces and composite components.
       * @whenToNotUse When the button needs a visible text label.
       */
      '2xs': 'cn-button-2xs',
      /**
       * @whenToUse Very tight spaces and composite components.
       * @whenToNotUse When the button needs a visible text label.
       */
      '3xs': 'cn-button-3xs'
    },
    rounded: {
      true: 'cn-button-rounded'
    },

    /**
     * Semantic meaning of the action, not decoration. Only applies to primary, secondary, outline and ghost. ai, plg-outline, plg-primary, link and transparent ignore it. primary with theme default renders the brand colour.
     */
    theme: {
      /** @whenToUse No special meaning. Use it unless the action is success, danger or warning. */
      default: 'cn-button-default',
      /** @whenToUse A positive confirmation, such as Approve. */
      success: 'cn-button-success',
      /**
       * @whenToUse Destroys data or cannot be undone, such as Delete.
       * @whenToNotUse Reversible actions. Overusing red teaches people to ignore it.
       */
      danger: 'cn-button-danger',
      /**
       * @whenToUse Pipelines only, for now.
       * @whenToNotUse Anywhere outside pipelines. For a retrievable action such as Archive, use outline with the default theme.
       */
      warning: 'cn-button-warning'
    }
  },
  defaultVariants: {
    variant: 'primary',
    size: 'md',
    theme: 'default'
  }
})

/** Emphasis level of the action. Pick by the action's standing in the view, not decoration. Prefer primary, then outline, then secondary. */
type ButtonVariant =
  /** @whenToUse The one action the view exists for. Only one per view or dialog. */
  | 'primary'
  /**
   * @whenToUse An alternative where outline genuinely cannot be used.
   * @whenToNotUse As a default second button. Reach for outline first.
   */
  | 'secondary'
  /** @whenToUse A real alternative beside the primary, such as Cancel. */
  | 'outline'
  /**
   * @whenToUse An action initiated by or handing off to AI.
   * @whenToNotUse With a theme. It takes none.
   */
  | 'ai'
  /**
   * @whenToUse The outlined call to action on PLG and growth surfaces.
   * @whenToNotUse Outside growth surfaces, or with a theme. It takes none.
   */
  | 'plg-outline'
  /**
   * @whenToUse The filled call to action on PLG and growth surfaces.
   * @whenToNotUse Outside growth surfaces, or with a theme. It takes none.
   */
  | 'plg-primary'
  /** @whenToUse Quiet actions in a toolbar, table row or card header. */
  | 'ghost'
  /**
   * @whenToUse An action that must read as inline text.
   * @whenToNotUse For navigation, use Link. Takes no theme.
   */
  | 'link'
  /**
   * @whenToUse Button behaviour with no chrome at all.
   * @whenToNotUse With a theme. It takes none.
   */
  | 'transparent'

/** Height, padding and gap. 2xs and 3xs always render icon-only and drop any text child, so pass aria-label. */
type ButtonSize =
  /** @whenToUse The default. Use it unless space forces smaller. */
  | 'md'
  /**
   * @whenToUse Only when space forces it.
   * @whenToNotUse As a default. Prefer md.
   */
  | 'sm'
  /**
   * @whenToUse Only when space forces it.
   * @whenToNotUse As a default. Prefer md.
   */
  | 'xs'
  /**
   * @whenToUse Very tight spaces and composite components.
   * @whenToNotUse When the button needs a visible text label.
   */
  | '2xs'
  /**
   * @whenToUse Very tight spaces and composite components.
   * @whenToNotUse When the button needs a visible text label.
   */
  | '3xs'

/** Semantic meaning of the action, not decoration. Only applies to primary, secondary, outline and ghost. ai, plg-outline, plg-primary, link and transparent ignore it. primary with theme default renders the brand colour. */
type ButtonTheme =
  /** @whenToUse No special meaning. Use it unless the action is success, danger or warning. */
  | 'default'
  /** @whenToUse A positive confirmation, such as Approve. */
  | 'success'
  /**
   * @whenToUse Destroys data or cannot be undone, such as Delete.
   * @whenToNotUse Reversible actions. Overusing red teaches people to ignore it.
   */
  | 'danger'
  /**
   * @whenToUse Pipelines only, for now.
   * @whenToNotUse Anywhere outside pipelines. For a retrievable action such as Archive, use outline with the default theme.
   */
  | 'warning'

// Guard: these hand-written unions must list exactly the cva variants. Typecheck fails if they drift.
type _ButtonVariant = Expect<SameValues<ButtonVariant, NonNullable<VariantProps<typeof buttonVariants>['variant']>>>
type _ButtonSize = Expect<SameValues<ButtonSize, NonNullable<VariantProps<typeof buttonVariants>['size']>>>
type _ButtonTheme = Expect<SameValues<ButtonTheme, NonNullable<VariantProps<typeof buttonVariants>['theme']>>>

type ButtonTooltipProps = Pick<TooltipProps, 'title' | 'content' | 'side' | 'align' | 'open'>

type CommonButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> &
  Omit<VariantProps<typeof buttonVariants>, 'variant' | 'size' | 'theme'> & {
    variant?: ButtonVariant | null
    size?: ButtonSize | null
    theme?: ButtonTheme | null
    /** The button label, or the single IconV2 for an icon-only button. Text children are dropped when iconOnly is set or size is 2xs or 3xs. */
    children?: React.ReactNode
    /** Disables the button. */
    disabled?: boolean
    /** What the button does inside a form. A button with no type acts as submit, so set button for a plain click. */
    type?: 'submit' | 'reset' | 'button'
    /** Do not use. Use the component's own props; if they can't do it, report the gap to the design system team. */
    className?: string
    /** Renders the single child (such as a router Link) instead of a <button>. The child owns the semantics, so disabled and type stop applying. */
    asChild?: boolean
    /** Shows a spinner and disables the button. Don't set it for an async onClick, which handles it for you. Sets no aria-busy, so announce long waits yourself. */
    loading?: boolean
    /** Renders a full pill shape instead of the default corner radius. */
    rounded?: boolean
    /** Click handler. Return a promise and the button shows loading until it settles. Handle rejection inside the handler. */
    onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void | Promise<unknown>
  }

type ButtonPropsIconOnlyRequired = {
  /** Renders a square button holding one icon and no text. Pass exactly one IconV2 child and an aria-label. Any other child is discarded. */
  iconOnly: true
  /** Tooltip title, content, side, align or open. Required with iconOnly unless ignoreIconOnlyTooltip is set. A tooltip does not name the button, so still pass aria-label. */
  tooltipProps: ButtonTooltipProps
}

type ButtonPropsIconOnlyIgnored = {
  /** Renders a square button holding one icon and no text. Pass exactly one IconV2 child and an aria-label. Any other child is discarded. */
  iconOnly: true
  /** Opts out of the icon-only tooltip requirement, for a button whose meaning is clear from adjacent text. It does not remove the need for an accessible name. */
  ignoreIconOnlyTooltip: true
  tooltipProps?: never
}

type ButtonPropsRegular = {
  /** Renders a square button holding one icon and no text. Pass exactly one IconV2 child and an aria-label. Any other child is discarded. */
  iconOnly?: boolean
  /** Tooltip title, content, side, align or open. Required with iconOnly unless ignoreIconOnlyTooltip is set. A tooltip does not name the button, so still pass aria-label. */
  tooltipProps?: ButtonTooltipProps
}

type ButtonProps = CommonButtonProps & (ButtonPropsIconOnlyRequired | ButtonPropsIconOnlyIgnored | ButtonPropsRegular)

type ButtonThemes = VariantProps<typeof buttonVariants>['theme']
type ButtonVariants = VariantProps<typeof buttonVariants>['variant']
type ButtonSizes = VariantProps<typeof buttonVariants>['size']

// add icon only aria attr if iconOnly is true

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      theme = 'default',
      rounded,
      iconOnly: iconOnlyProp = false,
      asChild = false,
      loading,
      disabled,
      children: _children,
      type = 'button',
      onClick,
      ...props
    },
    ref
  ) => {
    const [isPromiseLoading, setIsPromiseLoading] = useState(false)

    const Comp = asChild ? Slot : 'button'
    const microSize = size === '2xs' || size === '3xs'
    const iconOnly = iconOnlyProp || microSize

    // Handle onClick that might return a promise
    const handleClick = useCallback(
      (event: React.MouseEvent<HTMLButtonElement>) => {
        if (onClick) {
          const result = onClick(event)

          // Check if onClick returned a promise (result could be void)
          if (isPromise(result)) {
            setIsPromiseLoading(true)
            ;(result as Promise<unknown>).finally(() => {
              setIsPromiseLoading(false)
            })
          }
        }
      },
      [onClick]
    )

    const filteredChildren = iconOnly ? filterChildrenByDisplayNames(_children, [IconV2DisplayName])[0] : _children

    // Show loading if either loading prop is true or promise is loading
    const isLoading = loading || isPromiseLoading

    const children = isLoading ? (
      <>
        <IconV2 className="animate-spin" name="loader" />
        {/* When button state is 'loading' and iconOnly is true, we show only 1 icon */}
        {!iconOnly && filteredChildren}
      </>
    ) : (
      filteredChildren
    )

    const ButtonComp = (
      <Comp
        className={cn(buttonVariants({ variant, size, theme, rounded, className }), {
          'cn-button-icon-only': iconOnly
        })}
        ref={ref}
        disabled={disabled || isLoading}
        type={type}
        onClick={handleClick}
        data-loading={isLoading || undefined}
        {...omit(props, ['tooltipProps', 'ignoreIconOnlyTooltip'])}
      >
        {children}
      </Comp>
    )

    if (!isEmpty(props.tooltipProps)) {
      const buttonTooltipProps = props.tooltipProps

      return (
        <Tooltip hideArrow {...buttonTooltipProps}>
          {ButtonComp}
        </Tooltip>
      )
    }

    return ButtonComp
  }
)
Button.displayName = 'Button'

export { Button, buttonVariants }
export type {
  ButtonProps,
  ButtonThemes,
  ButtonVariants,
  ButtonSizes,
  ButtonTooltipProps,
  ButtonPropsIconOnlyRequired,
  ButtonPropsRegular
}
