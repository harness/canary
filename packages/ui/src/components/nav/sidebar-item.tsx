import { useCallback, useMemo, useState } from 'react'

import { useNav } from '@hooks/useNav'
import { noop } from 'lodash-es'

import { AppSidebarItem } from '../app-sidebar/sidebar-item'
import { NavbarItemType } from '../app-sidebar/types'
import { IconV2NamesType } from '../icon-v2/icon-v2'
import { Sidebar } from '../sidebar'

interface SidebarItemProps {
  item: NavbarItemType
  isPinned?: boolean
}

export default function SidebarItem({ item, isPinned }: SidebarItemProps) {
  const [open, setOpen] = useState(true)
  const { setRecent, setPinned } = useNav()

  const handleChangePinnedMenuItem = useCallback(
    (item: NavbarItemType, pin: boolean) => setPinned(item, pin),
    [setPinned]
  )

  const handleRemoveRecentMenuItem = useCallback((item: NavbarItemType) => setRecent(item, true), [setRecent])

  const actionButtons = useMemo(() => {
    if (item.permanentlyPinned) {
      return []
    }

    return [
      {
        iconName: isPinned ? ('pin-slash-solid' as IconV2NamesType) : ('pin' as IconV2NamesType),
        onClick: () => handleChangePinnedMenuItem(item, isPinned ? false : true)
      }
    ]
  }, [item, isPinned, handleChangePinnedMenuItem])

  if (Array.isArray(item.subItems) && item.subItems.length > 0) {
    return (
      <Sidebar.Item
        defaultSubmenuOpen={!isPinned}
        key={item.id}
        actionButtons={actionButtons}
        icon={item.iconName}
        title={item.title}
        subMenuOpen={open}
        onSubmenuChange={setOpen}
      >
        {item.subItems.map(subItem => (
          <Sidebar.MenuSubItem key={subItem.id} title={subItem.title} to={subItem.to} active={subItem.active} />
        ))}
      </Sidebar.Item>
    )
  }

  return (
    <AppSidebarItem
      key={item.id}
      hideMenuItems
      item={item}
      handleChangePinnedMenuItem={handleChangePinnedMenuItem}
      handleRemoveRecentMenuItem={handleRemoveRecentMenuItem}
      handleCustomNav={noop}
      actionButtons={actionButtons}
    />
  )
}
