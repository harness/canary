import { useEffect, useState } from 'react'

import type { ColumnDef } from '@tanstack/react-table'
import { getTheme, Themes } from '@utils/theme-utils'

import { DataTable, Layout, Text } from '@harnessio/ui/components'
import { SandboxLayout } from '@harnessio/views'

/**
 * Repro for UUI-4485 (gap 3): with a row click target (`onRowClick` / `getRowLink`) DataTable
 * paints an absolutely positioned `.cn-table-v2-cell-clickable-block` over the cell content.
 * Cell content can then miss hover (tooltips on truncated text never open).
 *
 * Each table has a "Hover target" column. Hover it: `mouseenter` events are counted, and
 * `document.elementFromPoint` reports which element is actually under the pointer at the
 * centre of that text.
 */

type Row = { id: string; name: string; description: string }

const rows: Row[] = [
  { id: 'a', name: 'Broken object level authorization', description: 'Endpoint returns objects of other tenants' },
  { id: 'b', name: 'Excessive data exposure', description: 'Response includes unused internal fields' }
]

const HoverTarget = ({ value, id }: { value: string; id: string }) => {
  const [enters, setEnters] = useState(0)
  return (
    <span data-testid={`hover-target-${id}`} onMouseEnter={() => setEnters(count => count + 1)}>
      {value} <span data-testid={`hover-count-${id}`}>[mouseenter: {enters}]</span>
    </span>
  )
}

const makeColumns = (tableId: string, cellHover = false): ColumnDef<Row>[] => [
  {
    id: 'name',
    accessorKey: 'name',
    header: 'Hover target',
    size: 420,
    meta: { cellHover },
    cell: info => <HoverTarget value={String(info.getValue())} id={`${tableId}-${info.row.original.id}`} />
  },
  { id: 'description', accessorKey: 'description', header: 'Description', size: 360 }
]

const Case = ({
  id,
  title,
  description,
  tableProps,
  cellHover = false
}: {
  id: string
  title: string
  description: string
  tableProps: Record<string, unknown>
  cellHover?: boolean
}) => (
  <Layout.Vertical gap="md" className="w-full" data-testid={`row-click-case-${id}`}>
    <Text variant="heading-subsection">{title}</Text>
    <Text variant="body-normal" color="foreground-3">
      {description}
    </Text>
    <DataTable<Row>
      columns={makeColumns(id, cellHover)}
      data={rows}
      getRowId={row => `${id}-${row.id}`}
      className="text-cn-1"
      {...tableProps}
    />
  </Layout.Vertical>
)

export const DataTableRowClickHoverDemo: React.FC = () => {
  const [theme] = useState<Themes>(getTheme)
  const [lastRowClick, setLastRowClick] = useState<string | null>(null)

  useEffect(() => {
    const bodyClass = document.body.classList
    for (const value of Object.values(Themes)) bodyClass.remove(value)
    bodyClass.add(theme)
  }, [theme])

  return (
    <SandboxLayout.Main>
      <SandboxLayout.Content className="w-full">
        <Layout.Vertical gap="2xl" className="w-full">
          <Text variant="heading-subsection">Row click target vs cell hover (UUI-4485, gap 3)</Text>

          <Case
            id="none"
            title="1. No row click (control)"
            description="Nothing paints over the cell. Hover works."
            tableProps={{}}
          />
          <Case
            id="onclick"
            title="2. onRowClick only (button overlay)"
            description="The overlay is a <button> with pointer-events: none, so the pointer should reach the cell content."
            tableProps={{ onRowClick: () => undefined }}
          />
          <Case
            id="link"
            title="3. getRowLink (anchor overlay)"
            description="The overlay is a real <a> that must receive the pointer so Cmd-click / open in new tab work. Cell content under it should miss hover."
            tableProps={{ getRowLink: (row: Row) => `/view-preview/data-table-row-click-hover-demo?row=${row.id}` }}
          />
          <Case
            id="both"
            title="4. getRowLink + onRowClick"
            description="Same anchor overlay with the click callback attached."
            tableProps={{
              getRowLink: (row: Row) => `/view-preview/data-table-row-click-hover-demo?row=${row.id}`,
              onRowClick: () => undefined
            }}
          />
          <Case
            id="lifted"
            title="5. getRowLink + onRowClick + meta.cellHover on the hover column"
            description="The Hover target column opts in with meta: { cellHover: true }. Its content is lifted above the anchor so it receives hover, and a plain click on it is forwarded to the row link (Cmd/Ctrl-click keeps its modifiers). The Description column is unchanged: hover there still hits the anchor."
            cellHover
            tableProps={{
              getRowLink: (row: Row) => `/view-preview/data-table-row-click-hover-demo?row=${row.id}`,
              onRowClick: (row: Row) => setLastRowClick(row.id)
            }}
          />
          <Text variant="body-normal" data-testid="last-row-click">
            onRowClick (case 5) last fired for row: {lastRowClick ?? 'none'}
          </Text>
        </Layout.Vertical>
      </SandboxLayout.Content>
    </SandboxLayout.Main>
  )
}

export default DataTableRowClickHoverDemo
