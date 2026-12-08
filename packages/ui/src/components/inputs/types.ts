import { InputOrientationProp } from '../form-primitives/control-group'
import { LabelProps } from '../form-primitives/label'

export interface CommonInputsProp
  extends InputOrientationProp,
    Pick<LabelProps, 'optional' | 'tooltipProps' | 'tooltipContent'> {
  label?: string
  wrapperClassName?: string
  caption?: string
  error?: string
  warning?: string
  labelSuffix?: LabelProps['suffix']
}
