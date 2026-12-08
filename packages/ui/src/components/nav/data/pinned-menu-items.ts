import { TFunctionWithFallback } from '@/context'

import { NavbarItemType } from '../../app-sidebar/types'

/**
 * No pinned menu items by default
 */
export const getPinnedMenuItems = (_t: TFunctionWithFallback): NavbarItemType[] => []
