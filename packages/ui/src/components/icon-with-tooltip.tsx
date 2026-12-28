import { PropsWithoutRef } from 'react'

import { cn } from '@/utils'

import { IconPropsV2, IconV2 } from './icon-v2/icon-v2'
import { Tooltip, TooltipProps } from './tooltip'

export interface IconWithTooltipProps extends Omit<TooltipProps, 'children'> {
  className?: string
  /**
   * If disabled, the tooltip will not be shown
   */
  disabled?: boolean
  iconProps?: IconPropsV2
}

export const IconWithTooltip = ({ className, disabled, iconProps, ...props }: IconWithTooltipProps) => (
  <Tooltip {...props}>
    <button type="button" className={cn({ 'pointer-events-none': disabled }, className)} disabled={disabled}>
      <IconV2 name="info-circle" size="md" {...(iconProps as PropsWithoutRef<IconPropsV2>)} />
    </button>
  </Tooltip>
)
