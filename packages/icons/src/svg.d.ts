declare module '*.svg?react' {
  import type { ForwardRefExoticComponent, RefAttributes } from 'react'

  import type { IconProps } from './createIcon'

  const Icon: ForwardRefExoticComponent<Omit<IconProps, 'ref'> & RefAttributes<SVGSVGElement>>
  export default Icon
}
