import { forwardRef, type FC, type ReactNode } from 'react'

import { useTranslation } from '@/context'
import { cn } from '@/utils'
import { Drawer as DrawerPrimitive } from 'vaul'

import { Button } from '../button'
import { ContainerHeader } from '../container-header'
import { IconV2, type IconV2NamesType } from '../icon-v2'
import { LogoV2, type LogoV2NamesType } from '../logo-v2'
import { type HeaderV2TabItem } from '../page/page-header-v2'
import { Skeleton } from '../skeletons'
import { Tabs } from '../tabs'
import { Text } from '../text'
import { DrawerTagline } from './Drawer.Tagline'

export interface DrawerHeaderV2Props {
  /**
   * Heading of the drawer, set on Drawer.Header. It also names the drawer for assistive technology, so always pass it.
   */
  title: string
  /** Small line above the title, such as a breadcrumb or category. Set on Drawer.Header. */
  tagline?: ReactNode
  /** Supporting line under the title, set on Drawer.Header. Add it when it helps the person understand the drawer. */
  description?: string
  /** Icon shown beside the title, set on Drawer.Header. Pass an IconV2 name, or { logo: name } for a logo. */
  icon?: IconV2NamesType | { logo: LogoV2NamesType }
  /** Buttons shown in the header, set on Drawer.Header. Put the form's own actions in Drawer.Footer, not here. */
  actions?: ReactNode
  tabs?: HeaderV2TabItem[]
  /** Hides the header's close button. Set on Drawer.Header. Do this instead of adding a second close button. */
  hideClose?: boolean
  /** Shows a loading placeholder in the header while the entity loads. Set on Drawer.Header. */
  isLoading?: boolean
  children?: ReactNode
  className?: string
}

const TabsSection: FC<{ items: HeaderV2TabItem[] }> = ({ items }) => {
  return (
    <Tabs.List variant="underlined">
      {items.map(tab => (
        <Tabs.Trigger
          key={tab.value}
          value={tab.value}
          icon={tab.icon}
          counter={tab.counter}
          badge={tab.badge}
          disabled={tab.disabled}
        >
          {tab.label}
        </Tabs.Trigger>
      ))}
    </Tabs.List>
  )
}

export const DrawerHeaderV2 = forwardRef<HTMLDivElement, DrawerHeaderV2Props>(
  (
    { title, tagline, description, icon, actions, tabs, hideClose = false, isLoading = false, children, className },
    ref
  ) => {
    const { t } = useTranslation()

    const IconOrLogoComp =
      (!!icon && typeof icon === 'object' && (
        <LogoV2 className="cn-drawer-header-v2-icon" name={icon.logo} size="sm" />
      )) ||
      (!!icon && typeof icon === 'string' && <IconV2 className="cn-drawer-header-v2-icon" name={icon} size="lg" />) ||
      null

    return (
      <div
        ref={ref}
        className={cn(
          'cn-drawer-header-v2',
          // Actions share the title line, so keep the tagline tight to the title.
          !!actions && !isLoading && 'cn-drawer-header-v2-tagline-tight',
          tabs?.length && 'border-b-0',
          className
        )}
      >
        {!description && (
          <DrawerPrimitive.Description className="sr-only">
            {t('component:dialog.noDescription', 'No description available')}
          </DrawerPrimitive.Description>
        )}
        {/* Tagline spans the full header width, flush left above the icon/logo and title. */}
        {tagline && (
          <DrawerTagline
            className={cn(
              'cn-drawer-header-v2-tagline',
              !hideClose && 'cn-drawer-header-v2-tagline-reserve-close',
              !!actions && !isLoading && 'cn-drawer-header-v2-tagline-reserve-actions'
            )}
          >
            {tagline}
          </DrawerTagline>
        )}
        <div
          className={cn(
            'cn-drawer-header-v2-title-row',
            // Single-line header: center the icon/logo (and close button) with the title.
            !description && !tagline && 'cn-drawer-header-v2-title-row-centered',
            // Tagline sits above the row: lift the actions and close button level with it.
            !!tagline && 'cn-drawer-header-v2-title-row-tagline',
            !!actions && !isLoading && 'cn-drawer-header-v2-title-row-actions'
          )}
        >
          {IconOrLogoComp}
          <ContainerHeader
            title={title}
            actionsClassName={tagline ? 'cn-drawer-header-v2-actions-raised' : undefined}
            actions={!isLoading ? actions : undefined}
            className="min-w-0 flex-1"
            renderTitle={node => <DrawerPrimitive.Title asChild>{node}</DrawerPrimitive.Title>}
          />
          {!hideClose && (
            <DrawerPrimitive.Close asChild>
              <Button
                className="cn-drawer-close-button"
                variant="ghost"
                iconOnly
                ignoreIconOnlyTooltip
                aria-label="Close"
              >
                <IconV2 className="cn-drawer-close-button-icon" name="xmark" skipSize />
              </Button>
            </DrawerPrimitive.Close>
          )}
        </div>
        {/* Description spans the full header width, flush left under the icon/logo and title. */}
        {description && (
          <DrawerPrimitive.Description asChild>
            <Text color="foreground-3" className="cn-drawer-header-v2-description">
              {description}
            </Text>
          </DrawerPrimitive.Description>
        )}
        {children && (
          <div className="cn-drawer-header-v2-metadata">
            {isLoading ? <Skeleton.Box className="h-10 w-full" /> : children}
          </div>
        )}
        {tabs && tabs.length > 0 && (
          <div className="cn-drawer-header-v2-tabs">
            <TabsSection items={tabs} />
          </div>
        )}
      </div>
    )
  }
)
DrawerHeaderV2.displayName = 'DrawerHeaderV2'
