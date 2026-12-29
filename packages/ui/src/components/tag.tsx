import { forwardRef } from 'react'

import type { Expect, SameValues } from '@utils/assert-types'
import { cn } from '@utils/cn'
import { cva, type VariantProps } from 'class-variance-authority'

import { Button } from './button'
import { IconPropsV2, IconV2, IconV2NamesType } from './icon-v2'

const tagVariants = cva('cn-tag', {
  variants: {
    /** Fill style. */
    variant: {
      outline: 'cn-tag-outline',
      secondary: 'cn-tag-secondary'
    },
    /** Tag height and type scale. */
    size: {
      md: '',
      sm: 'cn-tag-sm'
    },
    /**
     * Decorative colour or PLG theme, not a status. Pass a colour name or plg, never success, danger, warning or error, which don't compile.
     */
    theme: {
      gray: 'cn-tag-gray',
      blue: 'cn-tag-blue',
      brown: 'cn-tag-brown',
      cyan: 'cn-tag-cyan',
      /** @whenToNotUse A stable attribute. It looks identical to a success state. */
      green: 'cn-tag-success',
      'forest-green': 'cn-tag-forest-green',
      indigo: 'cn-tag-indigo',
      lime: 'cn-tag-lime',
      mint: 'cn-tag-mint',
      orange: 'cn-tag-orange',
      pink: 'cn-tag-pink',
      purple: 'cn-tag-purple',
      /** @whenToNotUse A stable attribute. It looks identical to a failure state. */
      red: 'cn-tag-danger',
      violet: 'cn-tag-violet',
      /** @whenToNotUse A stable attribute. It looks identical to a warning. */
      yellow: 'cn-tag-warning',
      plg: 'cn-tag-plg'
    },
    rounded: {
      true: 'cn-tag-rounded'
    }
  },
  defaultVariants: {
    variant: 'outline',
    size: 'md',
    theme: 'gray'
  }
})

/** Fill style. */
type TagVariant = 'outline' | 'secondary'

/** Tag height and type scale. */
type TagSize = 'md' | 'sm'

/** The colour themes a Tag takes. Decorative, not a status. */
type TagColorTheme =
  | 'gray'
  | 'blue'
  | 'brown'
  | 'cyan'
  /** @whenToNotUse A stable attribute. It looks identical to a success state. */
  | 'green'
  | 'forest-green'
  | 'indigo'
  | 'lime'
  | 'mint'
  | 'orange'
  | 'pink'
  | 'purple'
  /** @whenToNotUse A stable attribute. It looks identical to a failure state. */
  | 'red'
  | 'violet'
  /** @whenToNotUse A stable attribute. It looks identical to a warning. */
  | 'yellow'

/**
 * Decorative colour or PLG theme, not a status. Pass a colour name or plg, never success, danger, warning or error, which don't compile.
 */
type TagTheme = TagColorTheme | 'plg'

// Guard: these hand-written unions must list exactly the cva variants. Typecheck fails if they drift.
type _TagVariant = Expect<SameValues<TagVariant, NonNullable<VariantProps<typeof tagVariants>['variant']>>>
type _TagSize = Expect<SameValues<TagSize, NonNullable<VariantProps<typeof tagVariants>['size']>>>
type _TagTheme = Expect<SameValues<TagTheme, NonNullable<VariantProps<typeof tagVariants>['theme']>>>

type TagProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'role' | 'tabIndex'> & {
  variant?: TagVariant | null
  size?: TagSize | null
  theme?: TagTheme | null
  /** Renders a full pill shape instead of the default corner radius. */
  rounded?: boolean
  /** An IconV2 name shown before the text. */
  icon?: IconV2NamesType
  /** Extra props passed to the icon, except name, size, fallback and ref. Dropped in split mode. */
  iconProps?: Omit<IconPropsV2, 'name' | 'size' | 'fallback' | 'ref'>
  /**
   * With value, renders a key/value pair as one split tag: label on the left, value on the right. In split mode title, iconProps and DOM attributes (id, data-*, aria-*) are dropped. Compose two Tags yourself if you need them.
   */
  label?: string
  /**
   * The tag's text and the only required prop. Keep it short, since long text truncates and shows in a native tooltip.
   */
  value: string
  /** Visual state only. It sets no aria-disabled and doesn't stop onClick, so stop passing the handler instead. */
  disabled?: boolean
  /** Native tooltip. Falls back to value then label, so don't pass an empty string. Dropped in split mode. */
  title?: string
  /** Applies hover styling to a non-clickable tag. Overwritten in split mode. */
  enableHover?: boolean
  /** An IconV2 name for a dismiss or remove button after the text. Use it with onActionClick. */
  actionIcon?: IconV2NamesType
  /** Fires when the action icon is clicked. It stops propagation, so the tag's onClick doesn't also fire. */
  onActionClick?: () => void
  /** Accessible name for the action button, required for an icon-only action to be identifiable. */
  actionLabel?: string
  /** Classes for the left half of a split tag. */
  labelClassName?: string
  /** Classes for the right half of a split tag. */
  valueClassName?: string
}

const Tag = forwardRef<HTMLDivElement, TagProps>(
  (
    {
      variant,
      size,
      theme,
      rounded,
      icon,
      label,
      value,
      className,
      disabled = false,
      enableHover = false,
      title,
      actionIcon,
      onActionClick,
      actionLabel,
      labelClassName,
      valueClassName,
      iconProps,
      ...props
    },
    ref
  ) => {
    if (label && value) {
      return (
        <TagSplit
          ref={ref}
          {...{
            variant,
            size,
            theme: theme as TagColorTheme,
            rounded,
            icon,
            actionIcon,
            onActionClick,
            actionLabel,
            label: label,
            value,
            disabled,
            enableHover: Boolean(props.onClick),
            onClick: props.onClick,
            className,
            labelClassName,
            valueClassName
          }}
        />
      )
    }

    return (
      <div
        ref={ref}
        className={cn(
          tagVariants({ variant: theme === 'plg' ? 'outline' : variant, size, theme, rounded }),
          {
            'text-cn-disabled cursor-not-allowed': disabled,
            'cn-tag-hoverable': !disabled && (enableHover || props.onClick),
            'cursor-pointer': !disabled && props.onClick
          },
          className
        )}
        {...props}
      >
        {icon && (
          <IconV2
            size="xs"
            name={icon}
            {...iconProps}
            className={cn('cn-tag-icon', { 'text-cn-disabled': disabled }, iconProps?.className)}
          />
        )}
        <span className={cn('cn-tag-text', { 'text-cn-disabled': disabled })} title={title || value || label}>
          {value || label}
        </span>

        {actionIcon && (
          <Button
            iconOnly
            disabled={disabled}
            rounded={rounded}
            className="cn-tag-action-icon-button"
            variant="transparent"
            size={size === 'sm' ? '3xs' : '2xs'}
            onClick={e => {
              e.stopPropagation()
              e.preventDefault()
              onActionClick?.()
            }}
            ignoreIconOnlyTooltip
            aria-label={actionLabel}
          >
            <IconV2 skipSize name={actionIcon} className={cn('cn-tag-icon', { 'text-cn-disabled': disabled })} />
          </Button>
        )}
      </div>
    )
  }
)
Tag.displayName = 'Tag'

type TagSplitProps = Omit<TagProps, 'theme'> & {
  theme?: TagColorTheme | null
}

const TagSplit = forwardRef<HTMLDivElement, TagSplitProps>(
  (
    {
      variant,
      size,
      theme,
      rounded,
      icon,
      actionIcon,
      onActionClick,
      actionLabel,
      value,
      label = '',
      disabled = false,
      enableHover = false,
      onClick,
      className,
      labelClassName,
      valueClassName
    },
    ref
  ) => {
    const sharedProps = { variant, size, theme, rounded, disabled, onClick }

    return (
      <div
        className={cn('cn-tag-split flex w-fit items-center justify-center', className, {
          'cursor-not-allowed': disabled,
          'cn-tag-split-hoverable': !disabled && enableHover
        })}
        ref={ref}
      >
        {/* LEFT TAG - should never have a Reset Icon */}
        <Tag {...sharedProps} icon={icon} value={label} className={cn('cn-tag-split-left', labelClassName)} />

        {/* RIGHT TAG - should never have a tag Icon */}
        <Tag
          {...sharedProps}
          actionIcon={actionIcon}
          onActionClick={onActionClick}
          actionLabel={actionLabel}
          value={value}
          className={cn('cn-tag-split-right', valueClassName)}
        />
      </div>
    )
  }
)
TagSplit.displayName = 'TagSplit'

export { Tag, type TagProps, type TagColorTheme }
