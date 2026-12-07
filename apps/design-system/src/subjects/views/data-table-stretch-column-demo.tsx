import { useEffect, useLayoutEffect, useRef, useState } from 'react'

import type { ColumnDef } from '@tanstack/react-table'
import { getTheme, Themes } from '@utils/theme-utils'

import { Button, DataTable, Layout, StatusBadge, Text, type DataTableProps } from '@harnessio/ui/components'
import { SandboxLayout } from '@harnessio/views'

/**
 * UUI-4485 (gap 1): letting ONE column take the remaining table width with `meta.grow`.
 *
 * Every header/body cell gets inline `width`, `min-width` and `max-width` from the column size.
 * Without `meta.grow`, when the container is wider than the sum of the column sizes the browser
 * shares the extra width across ALL columns (Chrome ignores `max-width` on table cells), so
 * columns with a small `maxSize` (Severity, Count) still grow.
 *
 * The "meta.grow" toggle sets `meta: { grow: true }` on the stretch column(s) of every scenario
 * so you can compare the measured widths before (OFF) and after (ON). Each scenario is an edge
 * case the feature has to handle.
 */

type Issue = {
  group: string
  severity: 'critical' | 'high' | 'medium' | 'low'
  count: number
  description: string
  owner: string
}

const issues: Issue[] = [
  {
    group: 'Broken object level authorization',
    severity: 'critical',
    count: 14,
    description: 'Endpoint returns objects that belong to other tenants',
    owner: 'Platform'
  },
  {
    group: 'Excessive data exposure',
    severity: 'high',
    count: 9,
    description: 'Response includes internal fields not used by the client',
    owner: 'Payments'
  },
  {
    group: 'Missing rate limiting',
    severity: 'medium',
    count: 31,
    description: 'No throttling on authentication endpoints',
    owner: 'Identity'
  },
  {
    group: 'Verbose error messages',
    severity: 'low',
    count: 4,
    description: 'Stack traces visible in 500 responses',
    owner: 'Platform'
  }
]

const severityTheme = {
  critical: 'danger',
  high: 'warning',
  medium: 'info',
  low: 'success'
} as const

const indexColumn: ColumnDef<Issue> = {
  id: 'index',
  header: '#',
  cell: info => info.row.index + 1,
  size: 48,
  minSize: 48,
  maxSize: 48,
  enableResizing: false
}

const severityColumn: ColumnDef<Issue> = {
  id: 'severity',
  accessorKey: 'severity',
  header: 'Severity (max 120)',
  size: 120,
  minSize: 120,
  maxSize: 120,
  cell: info => (
    <StatusBadge variant="secondary" theme={severityTheme[info.getValue() as Issue['severity']]} size="sm">
      {String(info.getValue())}
    </StatusBadge>
  )
}

const countColumn: ColumnDef<Issue> = {
  id: 'count',
  accessorKey: 'count',
  header: 'Count (max 100)',
  size: 100,
  minSize: 100,
  maxSize: 100
}

const ownerColumn: ColumnDef<Issue> = {
  id: 'owner',
  accessorKey: 'owner',
  header: 'Owner (180)',
  size: 180,
  minSize: 120
}

const makeGroupColumn = (grow: boolean, overrides: Partial<ColumnDef<Issue>> = {}): ColumnDef<Issue> =>
  ({
    id: 'group',
    accessorKey: 'group',
    header: 'Group (stretch)',
    size: 240,
    minSize: 120,
    meta: { grow },
    ...overrides
  }) as ColumnDef<Issue>

const makeDescriptionColumn = (grow = false): ColumnDef<Issue> => ({
  id: 'description',
  accessorKey: 'description',
  header: 'Description (300)',
  size: 300,
  minSize: 200,
  meta: { grow }
})

const flatColumns = (grow: boolean, groupOverrides?: Partial<ColumnDef<Issue>>): ColumnDef<Issue>[] => [
  indexColumn,
  makeGroupColumn(grow, groupOverrides),
  severityColumn,
  countColumn,
  makeDescriptionColumn(),
  ownerColumn
]

const sumOfSizes = (columns: ColumnDef<Issue>[]): number =>
  columns.reduce((sum, col) => {
    const children = (col as { columns?: ColumnDef<Issue>[] }).columns
    return sum + (children ? sumOfSizes(children) : (col.size ?? 0))
  }, 0)

type Scenario = {
  id: string
  title: string
  description: string
  /** Receives the "meta.grow" toggle */
  getColumns: (grow: boolean) => ColumnDef<Issue>[]
  /** Fixed wrapper width in px; full width when omitted */
  width?: number
  tableProps?: Partial<DataTableProps<Issue>>
}

const scenarios: Scenario[] = [
  {
    id: 'baseline',
    title: '1. Baseline: one stretch column, no resizing',
    description:
      'Container is wider than the sum of the sizes. Expected with meta.grow ON: Group absorbs the extra space, Severity stays 120 and Count stays 100. OFF: the extra width is shared, so Severity and Count grow past their maxSize.',
    getColumns: grow => flatColumns(grow)
  },
  {
    id: 'resizing-handle-on-grow',
    title: '2. Column resizing on: stretch column has no handle',
    description:
      'With enableColumnResizing the table lives in an overlay host sized to max-content, so OFF the table never fills the container (widths stay at the configured sizes). With meta.grow ON the host fills the container so there is free width to take, and the stretch column does not render a resize handle (its width follows the free space). The handles on the other columns still work.',
    getColumns: grow => flatColumns(grow),
    tableProps: { enableColumnResizing: true }
  },
  {
    id: 'resizing-sibling',
    title: '3. Column resizing on: resize a sibling, the stretch column absorbs it',
    description:
      'Drag the Severity / Description / Owner handles with meta.grow ON: the dragged column changes size and the stretch column takes the difference. Dragging past the container width makes the table scroll horizontally.',
    getColumns: grow => flatColumns(grow, { enableResizing: false }),
    tableProps: { enableColumnResizing: true }
  },
  {
    id: 'multiple',
    title: '4. Several stretch columns',
    description:
      'Group and Description both stretch. With meta.grow ON they share the leftover width between them while the rest keep their sizes.',
    getColumns: grow => [
      indexColumn,
      makeGroupColumn(grow),
      severityColumn,
      countColumn,
      makeDescriptionColumn(grow),
      ownerColumn
    ]
  },
  {
    id: 'narrow',
    title: '5. Container narrower than the sum of sizes (600px)',
    description:
      'No leftover space, so the stretch column stays at its minSize/size floor and the table scrolls horizontally. Resizing is on, so the table gets minWidth: getTotalSize(). Toggling meta.grow should not change the widths here.',
    getColumns: grow => flatColumns(grow),
    width: 600,
    tableProps: { enableColumnResizing: true }
  },
  {
    id: 'pinned-edges',
    title: '6. Pinned columns on the edges (table-fixed layout)',
    description:
      '# is pinned left and Owner pinned right, which switches the table to table-layout: fixed. The stretch column is a centre column; with meta.grow ON it still takes the remaining space and the pinned columns stay put.',
    getColumns: grow => flatColumns(grow),
    tableProps: { columnPinning: { left: ['index'], right: ['owner'] } }
  },
  {
    id: 'pinned-grow',
    title: '7. meta.grow on a pinned column is ignored',
    description:
      '#, Group (meta.grow) and Severity are pinned left. Pinned offsets are computed from getSize() (Severity sits at left: 48 + 240 = 288px), so a stretching pinned column would not line up with the column after it. DataTable ignores meta.grow on pinned columns, so the toggle changes nothing here. Pinned columns also switch the table to table-layout: fixed, where free width is shared across the columns as before; use an unpinned stretch column (scenario 6) to take the free width.',
    getColumns: grow => flatColumns(grow),
    tableProps: { columnPinning: { left: ['index', 'group', 'severity'], right: [] } }
  },
  {
    id: 'grouped',
    title: '8. Grouped headers with a stretch leaf column',
    description:
      'Group is a leaf under the "Details" group header. The group header spans its children (colSpan), so with meta.grow ON the "Details" header grows with its stretch child. Resizing is on to cover the handle on leaf headers.',
    getColumns: grow => [
      indexColumn,
      {
        id: 'details',
        header: 'Details',
        columns: [makeGroupColumn(grow), severityColumn, countColumn, makeDescriptionColumn()]
      },
      ownerColumn
    ],
    tableProps: { enableColumnResizing: true }
  },
  {
    id: 'nested',
    title: '9. Resizable table nested in an expanded row (gap 2)',
    description:
      'A DataTable with enableColumnResizing rendered in renderSubComponent. The parent cell rule (.cn-table-v2-cell button { position: relative }) used to override the resizer (position: absolute), so every nested resizable header drew an extra line and shifted its layout. The resizers in the nested table should be absolutely positioned. Not affected by the meta.grow toggle.',
    getColumns: () => [
      indexColumn,
      makeGroupColumn(false, { header: 'Group' }),
      { ...severityColumn, header: 'Severity' },
      { ...ownerColumn, header: 'Owner' }
    ],
    tableProps: {
      enableExpanding: true,
      initiallyExpandAllRows: true,
      renderSubComponent: () => (
        <DataTable<Issue>
          columns={[
            { ...makeGroupColumn(false), id: 'nested-group', header: 'Nested group' },
            { ...countColumn, id: 'nested-count', header: 'Nested count', maxSize: undefined },
            { ...ownerColumn, id: 'nested-owner', header: 'Nested owner' }
          ]}
          data={issues.slice(0, 2)}
          getRowId={row => `nested-${row.group}`}
          enableColumnResizing
          className="text-cn-1"
        />
      )
    }
  }
]

const useHeaderWidths = (containerRef: React.RefObject<HTMLDivElement>, deps: unknown[]) => {
  const [widths, setWidths] = useState<{ label: string; width: number }[]>([])
  const [containerWidth, setContainerWidth] = useState(0)

  useLayoutEffect(() => {
    const container = containerRef.current
    if (!container) return

    const measure = () => {
      const ths = Array.from(container.querySelectorAll<HTMLElement>('thead th'))
      setWidths(ths.map(th => ({ label: th.innerText.trim(), width: Math.round(th.getBoundingClientRect().width) })))
      setContainerWidth(Math.round(container.getBoundingClientRect().width))
    }

    // Measure after the table has laid out
    const raf = requestAnimationFrame(measure)
    const observer = new ResizeObserver(measure)
    observer.observe(container)
    const table = container.querySelector('table')
    if (table) observer.observe(table)
    // Header cells can change width without the table changing size (e.g. a stretch column absorbing a drag)
    container.querySelectorAll('thead th').forEach(th => observer.observe(th))
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return { widths, containerWidth }
}

const ScenarioSection = ({ scenario, grow }: { scenario: Scenario; grow: boolean }) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const { widths, containerWidth } = useHeaderWidths(containerRef, [grow, scenario.id])
  const columns = scenario.getColumns(grow)

  return (
    <Layout.Vertical gap="md" className="w-full" data-testid={`stretch-scenario-${scenario.id}`}>
      <Text variant="heading-subsection">{scenario.title}</Text>
      <Text variant="body-normal" color="foreground-3">
        {scenario.description}
      </Text>

      <div className="border-cn-3 text-2 text-cn-1 rounded-md border p-3 font-mono" data-testid="stretch-widths">
        <div>
          container: {containerWidth}px, configured sizes sum: {sumOfSizes(columns)}px
        </div>
        <div>{widths.map(({ label, width }) => `${label}: ${width}px`).join('  |  ')}</div>
      </div>

      <div ref={containerRef} style={scenario.width ? { width: scenario.width, maxWidth: '100%' } : { width: '100%' }}>
        <DataTable<Issue>
          // remount so the measured widths always reflect a fresh layout
          key={`${scenario.id}-${grow}`}
          columns={columns}
          data={issues}
          getRowId={row => `${scenario.id}-${row.group}`}
          className="text-cn-1"
          {...scenario.tableProps}
        />
      </div>
    </Layout.Vertical>
  )
}

export const DataTableStretchColumnDemo: React.FC = () => {
  const [theme, setTheme] = useState<Themes>(getTheme)
  const [grow, setGrow] = useState(true)

  useEffect(() => {
    const bodyClass = document.body.classList
    for (const value of Object.values(Themes)) bodyClass.remove(value)
    bodyClass.add(theme)
    sessionStorage.setItem('view-preview-theme', theme)
  }, [theme])

  return (
    <SandboxLayout.Main>
      <SandboxLayout.Content className="w-full">
        <Layout.Vertical gap="2xl" className="w-full">
          <Layout.Horizontal align="center" justify="between" className="w-full">
            <Text variant="heading-subsection">Stretch column with meta.grow (UUI-4485, gap 1)</Text>
            <Layout.Horizontal gap="sm">
              <Button variant="outline" onClick={() => setTheme(theme === Themes.DARK ? Themes.LIGHT : Themes.DARK)}>
                Toggle theme
              </Button>
              <Button onClick={() => setGrow(v => !v)}>meta.grow: {grow ? 'ON' : 'OFF'}</Button>
            </Layout.Horizontal>
          </Layout.Horizontal>

          <Text variant="body-normal" color="foreground-3">
            The toggle sets <code>meta: {'{ grow: true }'}</code> on each scenario&apos;s stretch column(s). OFF shows
            the behaviour without the option. Every scenario below is an edge case the feature has to handle.
          </Text>

          {scenarios.map(scenario => (
            <ScenarioSection key={scenario.id} scenario={scenario} grow={grow} />
          ))}
        </Layout.Vertical>
      </SandboxLayout.Content>
    </SandboxLayout.Main>
  )
}

export default DataTableStretchColumnDemo
