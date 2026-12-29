import { forwardRef, type ReactNode, type SVGProps } from 'react'

export type IconProps = Omit<SVGProps<SVGSVGElement>, 'ref'> & {
  size?: number | string
  title?: string
}

export type IconOptions = {
  viewBox?: string
  fill?: string
}

export function createIcon(displayName: string, children: ReactNode, options: IconOptions = {}) {
  const { viewBox = '0 0 16 16', fill = 'none' } = options

  const Icon = forwardRef<SVGSVGElement, IconProps>(({ size = '1em', title, ...props }, ref) => (
    <svg
      ref={ref}
      width={size}
      height={size}
      viewBox={viewBox}
      fill={fill}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      {...props}
    >
      {title && <title>{title}</title>}
      {children}
    </svg>
  ))

  Icon.displayName = displayName
  return Icon
}
