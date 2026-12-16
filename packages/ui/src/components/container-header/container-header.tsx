import { type FC, type ReactElement, type ReactNode } from 'react'

import { Layout } from '../layout'
import { Text } from '../text'

export interface ContainerHeaderProps {
  /** Header title. A single line that is cut with an ellipsis when it is too long. */
  title: string
  /** Optional line rendered above the title (e.g. a tagline or breadcrumb). */
  caption?: ReactNode
  /** Supporting text under the title. Hidden when omitted. */
  description?: string
  /** Controls shown on the same row as the title, after it, such as buttons. */
  actions?: ReactNode
  /** Do not use. Use the component's own props; if they can't do it, report the gap to the design system team. */
  className?: string
  /** Applied to the description text — e.g. to clamp it to a fixed number of lines. */
  descriptionClassName?: string
  /** Applied to the wrapper around `actions`. */
  actionsClassName?: string
  /** Optional wrapper for the title element (e.g. DrawerPrimitive.Title asChild). */
  renderTitle?: (title: ReactElement) => ReactNode
  /** Optional wrapper for the description element (e.g. DrawerPrimitive.Description asChild). */
  renderDescription?: (description: ReactElement) => ReactNode
}

/**
 * A header block with a title, optional caption above it, optional actions beside it, and an optional description below.
 * DrawerHeaderV2 is built on it.
 *
 * @whenToUse The title area of a container such as a drawer or panel that needs a title, optional actions and a short description.
 * @whenToNotUse The header of a whole page (use Page.HeaderV2), or a heading inside body content (use Text).
 */
export const ContainerHeader: FC<ContainerHeaderProps> = ({
  title,
  caption,
  description,
  actions,
  className,
  descriptionClassName,
  actionsClassName,
  renderTitle,
  renderDescription
}) => {
  const titleElement = (
    <Text as="span" className="min-w-0 flex-1 truncate" variant="heading-base">
      {title}
    </Text>
  )

  const descriptionElement = description ? (
    <Text color="foreground-3" className={descriptionClassName}>
      {description}
    </Text>
  ) : null

  return (
    <Layout.Vertical gap="4xs" className={className}>
      {caption}
      <Layout.Horizontal align="center">
        {renderTitle ? renderTitle(titleElement) : titleElement}
        {actions && (
          <Layout.Horizontal gap="xs" align="center" className={actionsClassName}>
            {actions}
          </Layout.Horizontal>
        )}
      </Layout.Horizontal>
      {descriptionElement && (renderDescription ? renderDescription(descriptionElement) : descriptionElement)}
    </Layout.Vertical>
  )
}
ContainerHeader.displayName = 'ContainerHeader'
