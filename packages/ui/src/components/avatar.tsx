import { ComponentPropsWithoutRef, forwardRef } from 'react'

import * as AvatarPrimitive from '@radix-ui/react-avatar'
import type { Expect, SameValues } from '@utils/assert-types'
import { cn } from '@utils/cn'
import { getInitials } from '@utils/stringUtils'
import { cva, type VariantProps } from 'class-variance-authority'

import { IconV2, IconV2NamesType } from './icon-v2'
import { Tooltip, TooltipProps } from './tooltip'

export const avatarVariants = cva('cn-avatar', {
  variants: {
    /** Diameter of the avatar. The default is sm. */
    size: {
      /** @whenToUse A small "by whom" mark, such as the author in a table cell or header. */
      xs: 'cn-avatar-xs',
      /** @whenToUse The default. Lists, tables and pickers. */
      sm: 'cn-avatar-sm',
      /** @whenToUse Rows where the person is the main item, such as reviewers or history entries. */
      md: 'cn-avatar-md',
      /** @whenToUse The person is the subject, such as a profile header or details page. */
      lg: 'cn-avatar-lg'
    },
    rounded: {
      true: 'cn-avatar-rounded',
      false: ''
    }
  },
  defaultVariants: {
    size: 'sm',
    rounded: false
  }
})

export type AvatarTooltipProps = Pick<TooltipProps, 'title' | 'content' | 'side' | 'align'>

/** Diameter of the avatar. The default is sm. */
export type AvatarSize =
  /** @whenToUse A small "by whom" mark, such as the author in a table cell or header. */
  | 'xs'
  /** @whenToUse The default. Lists, tables and pickers. */
  | 'sm'
  /** @whenToUse Rows where the person is the main item, such as reviewers or history entries. */
  | 'md'
  /** @whenToUse The person is the subject, such as a profile header or details page. */
  | 'lg'

// Guard: this hand-written union must list exactly the cva variants. Typecheck fails if it drifts.
type _AvatarSize = Expect<SameValues<AvatarSize, NonNullable<VariantProps<typeof avatarVariants>['size']>>>

// Map avatar sizes to icon sizes
const avatarToIconSize: Record<AvatarSize, 'xs' | 'sm' | 'md'> = {
  xs: 'xs',
  sm: 'sm',
  md: 'sm',
  lg: 'md'
}

export interface AvatarProps extends ComponentPropsWithoutRef<'span'> {
  /** Who or what the avatar shows. Gives the initials, and the image alt text. Always pass it. */
  name?: string
  /** URL of the image. If it is missing or fails to load, the initials show instead. */
  src?: string
  size?: AvatarSize
  /** Renders a full circle instead of the default corner radius. */
  rounded?: boolean
  /** Shows name as written instead of initials. Only for short text, such as a two-letter code. */
  noInitials?: boolean
  /** Do not use. Use the component's own props; if they can't do it, report the gap to the design system team. */
  className?: string
  /** Shows a group icon instead of initials. Use it when the avatar stands for a group of people, such as a team or user group. */
  isGroup?: boolean
  /** Shows this icon instead of initials, for something that is not a person, such as the system. It wins over isGroup. */
  icon?: IconV2NamesType
}

const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(
  (
    { name = '', src, size = 'sm', rounded = false, className, noInitials = false, isGroup = false, icon, ...props },
    ref
  ) => {
    const initials = noInitials ? name : getInitials(name)
    const iconSize = avatarToIconSize[size]

    const renderFallbackIcon = () => {
      // Custom icon takes priority
      if (icon) {
        return <IconV2 name={icon} size={iconSize} className="cn-avatar-icon" />
      }
      // Group icon
      if (isGroup) {
        return <IconV2 name="group-1" size={iconSize} className="cn-avatar-icon" />
      }
      // Initials or default user icon
      return initials || <IconV2 name="user" size={iconSize} className="cn-avatar-icon" />
    }

    return (
      <AvatarPrimitive.Root ref={ref} className={cn(avatarVariants({ size, rounded }), className)} {...props}>
        {src ? (
          <>
            <AvatarPrimitive.Image src={src} alt={name} className="cn-avatar-image" />
            <AvatarPrimitive.Fallback className="cn-avatar-fallback">{renderFallbackIcon()}</AvatarPrimitive.Fallback>
          </>
        ) : (
          <AvatarPrimitive.Fallback
            className={`cn-avatar-fallback ${initials.length > 3 ? 'cn-avatar-fallback-small' : ''}`}
            delayMs={0}
          >
            {renderFallbackIcon()}
          </AvatarPrimitive.Fallback>
        )}
      </AvatarPrimitive.Root>
    )
  }
)

Avatar.displayName = 'Avatar'

export interface AvatarWithTooltipProps extends AvatarProps {
  /** Tooltip title, content, side or align. With none set, the tooltip shows the avatar's name. */
  tooltipProps?: AvatarTooltipProps
}

const AvatarWithTooltip = forwardRef<HTMLSpanElement, AvatarWithTooltipProps>(
  ({ tooltipProps, ...avatarProps }, ref) => {
    return (
      <Tooltip content={tooltipProps?.content || avatarProps.name || ''} {...tooltipProps}>
        <Avatar ref={ref} {...avatarProps} />
      </Tooltip>
    )
  }
)

AvatarWithTooltip.displayName = 'AvatarWithTooltip'

export { Avatar, AvatarWithTooltip }
