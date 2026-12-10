import { SidebarProvider, useSidebar, UseSidebarSignature } from './sidebar-context'
import { SidebarItem, SidebarItemProps, SidebarMenuSubItem } from './sidebar-item'
import { SidebarPopover } from './sidebar-popover'
import { SidebarToggleMenuButton, type SidebarToggleMenuButtonProps } from './sidebar-toggle-menu-button'
import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarMenuSkeleton,
  SidebarRail,
  SidebarRoot,
  SidebarSeparator,
  SidebarTrigger,
  type SidebarGroupProps
} from './sidebar-units'

const Sidebar = {
  Root: SidebarRoot,
  Content: SidebarContent,
  Footer: SidebarFooter,
  Group: SidebarGroup,
  Header: SidebarHeader,
  Inset: SidebarInset,
  Item: SidebarItem,
  MenuSkeleton: SidebarMenuSkeleton,
  MenuSubItem: SidebarMenuSubItem,
  Popover: SidebarPopover,
  Provider: SidebarProvider,
  Rail: SidebarRail,
  Separator: SidebarSeparator,
  Trigger: SidebarTrigger,
  ToggleMenuButton: SidebarToggleMenuButton
}

export {
  Sidebar,
  useSidebar,
  type SidebarGroupProps,
  type SidebarItemProps,
  type SidebarToggleMenuButtonProps,
  type UseSidebarSignature
}
export { DraggableSidebarDivider, SIDEBAR_MIN_WIDTH, SIDEBAR_MAX_WIDTH } from './draggable-sidebar-divider'
