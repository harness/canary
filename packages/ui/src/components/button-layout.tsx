import { forwardRef, HTMLAttributes, PropsWithChildren, ReactNode } from 'react'

import { cn } from '@utils/cn'
import { cva, VariantProps } from 'class-variance-authority'

const buttonLayoutVariants = cva('cn-button-layout', {
  variants: {
    orientation: {
      horizontal: 'cn-button-layout-horizontal',
      vertical: 'cn-button-layout-vertical'
    },
    horizontalAlign: {
      start: 'cn-button-layout-horizontal-start',
      end: 'cn-button-layout-horizontal-end'
    }
  },
  defaultVariants: {
    orientation: 'horizontal',
    horizontalAlign: 'end'
  }
})

interface ButtonLayoutCustomProps extends PropsWithChildren<VariantProps<typeof buttonLayoutVariants>> {
  /** Put Buttons in ButtonLayout.Primary and ButtonLayout.Secondary so the group places them for you. */
  children: ReactNode
  /** Do not use. Use the component's own props; if they can't do it, report the gap to the design system team. */
  className?: string
  /** Direction the buttons are laid out in. Defaults to horizontal. Vertical puts Primary on top. */
  orientation?: 'horizontal' | 'vertical'
  /** Which edge the Primary group sits on when horizontal. end puts Primary on the right and Secondary on the left. start flips them. Defaults to end. */
  horizontalAlign?: 'start' | 'end'
}
export type ButtonLayoutRootProps = ButtonLayoutCustomProps & HTMLAttributes<HTMLDivElement>

/**
 * Lays out a page or dialog's action buttons: the main actions in Primary, the lesser ones in Secondary.
 * @whenToUse The footer actions of a form, dialog or card, such as Save and Cancel.
 * @whenToNotUse Joined buttons that act as one control, use ButtonGroup.
 */
const ButtonLayoutRoot = ({
  orientation = 'horizontal',
  horizontalAlign = 'end',
  className,
  ...props
}: ButtonLayoutRootProps) => {
  return <div className={cn(buttonLayoutVariants({ orientation, horizontalAlign }), className)} {...props} />
}
ButtonLayoutRoot.displayName = 'ButtonLayoutRoot'

/**
 * The main actions, such as Save. Sits at the end of a horizontal layout and on top of a vertical one.
 * @whenToUse The action you want people to take.
 */
const ButtonLayoutPrimary = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => <div ref={ref} className={cn('cn-button-layout-primary', className)} {...props} />
)
ButtonLayoutPrimary.displayName = 'ButtonLayoutPrimary'

/**
 * The lesser actions, such as Cancel. Sits at the start of a horizontal layout and below a vertical one.
 * @whenToUse Cancel, Back and other alternatives to the main action.
 */
const ButtonLayoutSecondary = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => <div ref={ref} className={cn('cn-button-layout-secondary', className)} {...props} />
)
ButtonLayoutSecondary.displayName = 'ButtonLayoutSecondary'

export const ButtonLayout = Object.assign((props: ButtonLayoutRootProps) => <ButtonLayoutRoot {...props} />, {
  Root: ButtonLayoutRoot,
  Primary: ButtonLayoutPrimary,
  Secondary: ButtonLayoutSecondary
})
