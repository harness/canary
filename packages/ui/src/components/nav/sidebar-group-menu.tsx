import { cn } from '@utils/cn'

import { Drawer } from '../drawer'
import { Layout } from '../layout'
import { Sidebar } from '../sidebar'
import { ScopedMenuGroupType, ScopedNavbarItemType } from './types'

export default function SidebarGroupMenu({
  menuItems,
  variant = 'default'
}: {
  menuItems: ScopedMenuGroupType[]
  variant?: 'default' | 'popover'
}) {
  const isPopover = variant === 'popover'

  const renderMenuItems = (items: ScopedNavbarItemType[]) => {
    return (
      <div
        className={cn('cn-sidebar-group-items', {
          'cn-sidebar-group-items-popover': isPopover
        })}
      >
        {items.map(item => (
          <Drawer.Close key={item.id} asChild>
            <Sidebar.Item
              to={item.to}
              title={item.title}
              icon={item.iconName}
              className={cn({ 'cn-sidebar-item-popover': isPopover })}
            />
          </Drawer.Close>
        ))}
      </div>
    )
  }

  return (
    <Layout.Flex direction="column" gap="none">
      {menuItems.map((group, index) => (
        <>
          <Sidebar.Group label={(group.title ?? '').toUpperCase()} key={group.groupId}>
            {renderMenuItems(group.items)}
          </Sidebar.Group>
          {index !== menuItems.length - 1 && <Sidebar.Separator />}
        </>
      ))}
    </Layout.Flex>
  )
}
