import { FC } from 'react'

import { Button } from '../button'
import { DropdownMenu } from '../dropdown-menu'
import { CheckboxOptions } from '../filters/types'
import { IconV2 } from '../icon-v2/icon-v2'
import { Text } from '../text'

export interface DataTableColumnFilterDropdownProps {
  columns: CheckboxOptions[]
  visibleColumns: string[]
  onCheckedChange: (columnName: string, checked: boolean) => void
  onReset?: () => void
}

export const DataTableColumnFilterDropdown: FC<DataTableColumnFilterDropdownProps> = ({
  columns,
  visibleColumns,
  onCheckedChange,
  onReset
}) => {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <Button variant="outline">
          Columns
          <Text color="foreground-4">
            {visibleColumns?.length || 0}/{columns?.length || 0}
          </Text>
          <IconV2 name="nav-arrow-down" />
        </Button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Content>
        {columns.map(column => (
          <DropdownMenu.CheckboxItem
            key={column.value}
            title={column.label}
            checked={visibleColumns.includes(column.value)}
            disabled={column.disabled}
            onCheckedChange={checked => {
              if (column.disabled) return
              onCheckedChange(column.value, checked)
            }}
          />
        ))}
        {onReset && (
          <DropdownMenu.Footer>
            <Button size="xs" variant="transparent" onClick={onReset}>
              <IconV2 size="xs" name="refresh" />
              Reset
            </Button>
          </DropdownMenu.Footer>
        )}
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  )
}

DataTableColumnFilterDropdown.displayName = 'DataTableColumnFilterDropdown'
