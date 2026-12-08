import { useState } from 'react'

import { Button } from '../button'
import { DropdownMenu } from '../dropdown-menu'
import { IconV2 } from '../icon-v2/icon-v2'
import { Text } from '../text'
import { SortOption } from './type'

interface SimpleSortProps {
  sortOptions: SortOption[]
  defaultSort?: string
  onSortChange?: (sortSelections: string) => void
}

export default function SimpleSort(props: SimpleSortProps) {
  const { sortOptions, defaultSort, onSortChange } = props
  const [sortSelections, updateSortSelections] = useState(defaultSort)
  const selectedOptionLabel = sortOptions.find(option => option.value === sortSelections)?.label

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <Button size="md" variant="outline">
          <IconV2 name="arrows-updown" size="sm" />
          <Text truncate>{selectedOptionLabel || 'Sort'}</Text>
          <IconV2 name="nav-arrow-down" size="sm" />
        </Button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Content align="end" className="min-w-56">
        {sortOptions.map(option => (
          <DropdownMenu.Item
            key={option.value}
            title={option.label}
            checkmark={option.value === sortSelections}
            onSelect={() => {
              updateSortSelections(option.value)
              onSortChange?.(option.value)
            }}
          >
            {option.label}
          </DropdownMenu.Item>
        ))}
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  )
}
