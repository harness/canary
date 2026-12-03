import { forwardRef, type FC, type ReactNode } from 'react'

import { useTranslation } from '@/context'
import { cn } from '@/utils'
import { Drawer as DrawerPrimitive } from 'vaul'

import { Button } from '../button'
import { ContainerHeader } from '../container-header'
import { IconV2, type IconPropsV2, type IconV2Color, type IconV2NamesType } from '../icon-v2'
import { LogoV2, type LogoV2NamesType } from '../logo-v2'
import { type HeaderV2TabItem } from '../page/page-header-v2'
import { Skeleton } from '../skeletons'
import { Tabs } from '../tabs'
import { DrawerTagline } from './Drawer.Tagline'

export type DrawerHeaderV2Icon =
  | IconV2NamesType
  | { logo: LogoV2NamesType }
  | { name: IconV2NamesType; color?: IconV2Color; size?: IconPropsV2['size'] }

export interface DrawerHeaderV2Props {
  title: string
  /** Tagline / breadcrumb rendered above the title. */
  tagline?: ReactNode
  description?: string
  icon?: DrawerHeaderV2Icon
  actions?: ReactNode
  tabs?: HeaderV2TabItem[]
  hideClose?: boolean
  isLoading?: boolean
  /** Vertical alignment of the icon, title block and close button. */
  align?: 'start' | 'center'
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
    {
      title,
      tagline,
      description,
      icon,
      actions,
      tabs,
      hideClose = false,
      isLoading = false,
      align = 'start',
      children,
      className
    },
    ref
  ) => {
    const { t } = useTranslation()

    const IconOrLogoComp = !icon ? null : typeof icon === 'string' ? (
      <IconV2 className="cn-drawer-header-v2-icon" name={icon} size="xl" />
    ) : 'logo' in icon ? (
      <LogoV2 className="cn-drawer-header-v2-icon" name={icon.logo} size="md" />
    ) : (
      <IconV2 className="cn-drawer-header-v2-icon" name={icon.name} color={icon.color} size={icon.size ?? 'xl'} />
    )

    return (
      <div ref={ref} className={cn('cn-drawer-header-v2', tabs?.length && 'border-b-0', className)}>
        {!description && (
          <DrawerPrimitive.Description className="sr-only">
            {t('component:dialog.noDescription', 'No description available')}
          </DrawerPrimitive.Description>
        )}
        <div
          className={cn('cn-drawer-header-v2-title-row', align === 'center' && 'cn-drawer-header-v2-title-row-center')}
        >
          {IconOrLogoComp}
          <ContainerHeader
            title={title}
            caption={tagline ? <DrawerTagline>{tagline}</DrawerTagline> : undefined}
            description={description}
            descriptionClassName="cn-drawer-header-v2-description"
            actions={!isLoading ? actions : undefined}
            className="min-w-0 flex-1"
            renderTitle={node => <DrawerPrimitive.Title asChild>{node}</DrawerPrimitive.Title>}
            renderDescription={node => <DrawerPrimitive.Description asChild>{node}</DrawerPrimitive.Description>}
          />
          {!hideClose && (
            <DrawerPrimitive.Close asChild>
              <Button className="cn-drawer-close-button" variant="ghost" iconOnly ignoreIconOnlyTooltip>
                <IconV2 className="cn-drawer-close-button-icon" name="xmark" skipSize />
              </Button>
            </DrawerPrimitive.Close>
          )}
        </div>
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
