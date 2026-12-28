import { useTranslation } from '@/context'
import { SyntheticListenerMap } from '@dnd-kit/core/dist/hooks/utilities'
import { wrapConditionalArrayElements } from '@utils/mergeUtils'

import { Sidebar } from '../sidebar'
import { SidebarItemProps } from '../sidebar/sidebar-item'
import { NavbarItemType } from './types'

interface NavbarItemProps {
  /** The page this row opens: its title, icon and link. Set permanentlyPinned on it to stop people unpinning the row. */
  item: NavbarItemType
  /** True for a row in the recent list: its menu offers Pin and Remove. False for a pinned row: its menu offers Reorder and Unpin. The default is false. */
  isRecent?: boolean
  /** Called when the person picks Pin on a recent row, or Unpin on a pinned row. */
  handleChangePinnedMenuItem: (item: NavbarItemType, pin: boolean) => void
  /** Called when the person picks Remove on a recent row. */
  handleRemoveRecentMenuItem: (item: NavbarItemType) => void
  /** Called when the person picks Reorder on a pinned row. Required even when hideMenuItems is set. */
  handleCustomNav: () => void
  /** Greys the row out and stops it opening its page. */
  disabled?: boolean
  /** Extra buttons on the row, shown only while the sidebar is expanded. */
  actionButtons?: SidebarItemProps['actionButtons']
  /** Removes the row's menu. The three handlers are still required. */
  hideMenuItems?: boolean
  /** Marks the row for the page the person is on. */
  active?: boolean
  /** Adds a drag handle so the row can be reordered. Pass dragAttributes and dragListeners from the drag-and-drop library with it. */
  draggable?: boolean
  /** Attributes from the drag-and-drop library for the drag handle. Only used with draggable. */
  dragAttributes?: React.HTMLAttributes<HTMLElement>
  /** Event listeners from the drag-and-drop library for the drag handle. Only used with draggable. */
  dragListeners?: SyntheticListenerMap
}

/**
 * One row in the app's main left-hand navigation, with a menu to pin, unpin, reorder or remove it.
 * @whenToNotUse A plain navigation link. Use Sidebar.Item. This row is only for the app sidebar's pinned and recent lists.
 */
export const AppSidebarItem = ({
  item,
  isRecent = false,
  handleChangePinnedMenuItem,
  handleRemoveRecentMenuItem,
  handleCustomNav,
  disabled = false,
  actionButtons,
  hideMenuItems = false,
  active = false,
  draggable,
  dragAttributes,
  dragListeners
}: NavbarItemProps) => {
  const { t } = useTranslation()

  const handlePin = () => handleChangePinnedMenuItem(item, isRecent)
  const handleRemoveRecent = () => handleRemoveRecentMenuItem(item)

  const actionMenuItems = isRecent
    ? [
        { title: t('component:navbar.pin', 'Pin'), onSelect: handlePin },
        { title: t('component:navbar.remove', 'Remove'), onSelect: handleRemoveRecent }
      ]
    : [
        { title: t('component:navbar.reorder', 'Reorder'), onSelect: handleCustomNav },
        ...wrapConditionalArrayElements(
          [{ title: t('component:navbar.unpin', 'Unpin'), onSelect: handlePin }],
          !item.permanentlyPinned
        )
      ]

  return (
    <Sidebar.Item
      end
      title={item.title}
      to={item.to || ''}
      icon={item.iconName}
      actionMenuItems={hideMenuItems ? undefined : actionMenuItems}
      disabled={disabled}
      actionButtons={actionButtons}
      active={active}
      draggable={draggable}
      dragAttributes={dragAttributes}
      dragListeners={dragListeners}
    />
  )
}
AppSidebarItem.displayName = 'AppSidebarItem'
