import { ComponentProps, FC, forwardRef, ReactNode, Ref } from 'react'

import { cn } from '@utils/cn'
import omit from 'lodash-es/omit'

import { Button, ButtonProps } from './button'
import { DropdownMenu } from './dropdown-menu'
import { TooltipProps } from './tooltip'

type BaseButtonProps = Omit<ButtonProps, 'size' | 'theme' | 'asChild' | 'rounded' | 'type'>

type DropdownPropsType = {
  /** The menu items, such as DropdownMenu.Item entries. */
  content: ReactNode
  /** Props for the menu panel, such as its side or alignment. */
  contentProps?: ComponentProps<typeof DropdownMenu.Content>
}

export type ButtonGroupButtonProps = BaseButtonProps & {
  ref?: Ref<HTMLButtonElement>
  /** Makes this button open a dropdown menu instead of acting on click. Pass the menu items as content. */
  dropdownProps?: DropdownPropsType
}

export interface ButtonGroupProps extends Pick<ButtonProps, 'size'> {
  /** Direction the buttons are laid out in. Defaults to horizontal. Use vertical only in a narrow column. */
  orientation?: 'horizontal' | 'vertical'
  /** One entry per button, in order. Each takes the Button props except size, theme, asChild, rounded and type, which the group controls. A button's variant defaults to outline. */
  buttonsProps: ButtonGroupButtonProps[]
  /** Do not use. Use the component's own props; if they can't do it, report the gap to the design system team. */
  className?: string
  /** Makes every button icon-only, overriding each button's own iconOnly. Each icon-only button still needs an aria-label and tooltipProps. */
  iconOnly?: boolean
}

interface WrapperProps {
  children: ReactNode
  dropdownProps?: DropdownPropsType
  orientation: 'horizontal' | 'vertical'
}

const Wrapper: FC<WrapperProps> = ({ children, dropdownProps, orientation }) => {
  if (dropdownProps) {
    return (
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>{children}</DropdownMenu.Trigger>
        <DropdownMenu.Content side={orientation === 'vertical' ? 'right' : 'bottom'} {...dropdownProps?.contentProps}>
          {dropdownProps.content}
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    )
  }

  return <>{children}</>
}

/**
 * A row or column of joined buttons that act as one control.
 * @whenToUse Closely related actions that belong together, such as a split action with a dropdown.
 * @whenToNotUse Choosing one option from several, use Tabs or a toggle. Unrelated actions, use separate Buttons.
 */
export const ButtonGroup = forwardRef<HTMLDivElement, ButtonGroupProps>(
  ({ orientation = 'horizontal', buttonsProps, size = 'md', iconOnly: iconOnlyProp, className }, ref) => {
    return (
      <div
        className={cn(
          'cn-button-group',
          orientation === 'vertical' ? 'cn-button-group-vertical' : 'cn-button-group-horizontal',
          className
        )}
        ref={ref}
      >
        {buttonsProps.map((buttonProps, index) => {
          const { className, variant, iconOnly: iconOnlyRest, ref: buttonRef, ...restButtonProps } = buttonProps
          const tooltipProps = 'tooltipProps' in buttonProps ? buttonProps.tooltipProps : undefined
          const dropdownProps = 'dropdownProps' in buttonProps ? buttonProps.dropdownProps : undefined
          const iconOnly = iconOnlyProp ?? iconOnlyRest ?? false
          const mergedTooltip = tooltipProps
            ? {
                ...tooltipProps,
                side: orientation === 'vertical' ? 'right' : ('top' as TooltipProps['side'])
              }
            : undefined

          return (
            <Wrapper key={index} dropdownProps={dropdownProps} orientation={orientation}>
              <Button
                ref={buttonRef}
                className={cn(
                  className,
                  { 'cn-button-group-first': !index },
                  { 'cn-button-group-last': index === buttonsProps.length - 1 }
                )}
                variant={variant ?? 'outline'}
                size={size}
                {...omit(restButtonProps, ['tooltipProps', 'dropdownProps'])}
                iconOnly={iconOnly}
                tooltipProps={mergedTooltip}
              />
            </Wrapper>
          )
        })}
      </div>
    )
  }
)
ButtonGroup.displayName = 'ButtonGroup'

export type { BaseButtonProps as ButtonGroupBaseButtonProps }
