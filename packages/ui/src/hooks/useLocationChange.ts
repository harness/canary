import { useEffect } from 'react'

import { useRouterContext } from '@/context'

import { NavbarItemType } from '../components/app-sidebar/types'

export const useLocationChange = ({
  items,
  onRouteChange
}: {
  items: NavbarItemType[]
  onRouteChange: (item: NavbarItemType) => void
}) => {
  const { location } = useRouterContext()
  useEffect(() => {
    const matchedItem = items.find(item => item.to === location.pathname)
    if (matchedItem) {
      onRouteChange(matchedItem)
    }
  }, [location])
}
