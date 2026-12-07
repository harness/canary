import {
  CSSProperties,
  Fragment,
  KeyboardEvent,
  MouseEvent,
  TouchEvent,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState
} from 'react'

import { Button, Checkbox, IconV2, PaginationProps, Table, tableVariants } from '@/components'
import {
  Column,
  ColumnDef,
  ColumnPinningState,
  ExpandedState,
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  getSortedRowModel,
  Header,
  OnChangeFn,
  Row,
  RowPinningState,
  RowSelectionState,
  SortingState,
  TableOptions,
  Table as TanstackTable,
  useReactTable
} from '@tanstack/react-table'
import { cn } from '@utils/cn'
import { type VariantProps } from 'class-variance-authority'

import './types'

import { useSpacerHeight } from './use-spacer-height'
import { getStickyCellStyles, type StickyCellVertical } from './utils'

/**
 * A column stretches into the table's free width when it opts in with `meta.grow`.
 * Pinned columns never grow: their sticky offsets are computed from the configured size.
 */
const isGrowColumn = <TData,>(column: Column<TData, unknown>) => !!column.columnDef.meta?.grow && !column.getIsPinned()

/**
 * TanStack merges its default `minSize: 20` into every resolved `columnDef`, so an omitted `minSize`
 * can no longer be told apart from a real one. Grow columns document `size` as the fallback floor,
 * so set it on the raw def up front. When `size` is omitted too, the explicit `undefined` still
 * overrides the default and `getColumnSizeStyle` falls back to the resolved size.
 */
const withGrowMinSize = <TData,>(cols: ColumnDef<TData, unknown>[]): ColumnDef<TData, unknown>[] =>
  cols.map(col => {
    if ('columns' in col && col.columns) return { ...col, columns: withGrowMinSize(col.columns) }
    return col.meta?.grow && col.minSize === undefined ? { ...col, minSize: col.size } : col
  })

/**
 * Inline size of a header/body cell. Fixed columns are pinned to their size so the browser
 * cannot redistribute free width over them. Grow columns use `width: auto` and no `max-width`,
 * so they take the remaining space while `minSize`/`size` stays as their floor.
 */
const getColumnSizeStyle = <TData,>(column: Column<TData, unknown>, size: number): CSSProperties =>
  isGrowColumn(column)
    ? { width: 'auto', minWidth: column.columnDef.minSize ?? size, maxWidth: 'none' }
    : {
        width: size,
        minWidth: column.columnDef.minSize ?? size,
        maxWidth: column.columnDef.maxSize ?? size
      }

export interface DataTableProps<TData> {
  data: TData[]
  columns: ColumnDef<TData, unknown>[]
  size?: VariantProps<typeof tableVariants>['size']
  variant?: VariantProps<typeof tableVariants>['variant']
  paginationProps?: PaginationProps
  getRowClassName?: (row: Row<TData>) => string | undefined
  onRowClick?: (data: TData, index: number) => void
  disableHighlightOnHover?: boolean
  className?: string
  currentSorting?: SortingState
  /**
   * See {@link https://tanstack.com/table/latest/docs/api/features/sorting#manualsorting React Table docs}.
   * Unless disabled, you must sort the data yourself (such as on the server side).
   */
  manualSorting?: boolean
  currentRowSelection?: RowSelectionState
  columnPinning?: ColumnPinningState

  /**
   * Array of column IDs to be visible
   */
  visibleColumns?: string[]

  getRowId?: (row: TData) => string
  /**
   * Callback for when sorting changes. Use this for server-side sorting.
   */
  onSortingChange?: OnChangeFn<SortingState>
  /**
   * Enable row selection
   */
  enableRowSelection?: boolean
  /**
   * Default row selection state
   */
  defaultRowSelection?: RowSelectionState
  /**
   * Callback for when row selection changes
   */
  onRowSelectionChange?: OnChangeFn<RowSelectionState>
  /**
   * Enable expandable rows
   */
  enableExpanding?: boolean
  /**
   * Function to determine if a row can be expanded
   */
  getRowCanExpand?: (row: Row<TData>) => boolean
  /**
   * Function to determine if a row can be selected
   */
  getRowCanSelect?: (row: Row<TData>) => boolean
  /**
   * Function to determine if a row is disabled.
   * Disabled rows have reduced opacity, show a not-allowed cursor,
   * and cannot be clicked, selected, or expanded.
   */
  getIsRowDisabled?: (row: Row<TData>) => boolean
  /**
   * Function to generate a navigation link for a row.
   * When provided, the row renders as a link navigating to the returned URL.
   */
  getRowLink?: (data: TData, index: number) => string
  /**
   * When true, all rows are expanded initially. Defaults to false (all collapsed).
   * Overridden by `currentExpanded` when provided.
   */
  initiallyExpandAllRows?: boolean
  /**
   * Current expanded rows state
   */
  currentExpanded?: ExpandedState
  /**
   * Callback for when expanded state changes
   */
  onExpandedChange?: OnChangeFn<ExpandedState>
  /**
   * Render function for expanded row content (detail-panel mode).
   * Ignored when `getSubRows` is provided (tree mode).
   */
  renderSubComponent?: (props: { row: Row<TData> }) => React.ReactNode
  /**
   * Extract child rows from a data item to enable tree/nested row mode.
   * When provided, expanded rows render their children as indented table rows
   * sharing the same column structure, instead of a detail-panel sub-component.
   */
  getSubRows?: (originalRow: TData, index: number) => TData[] | undefined
  /**
   * Enable column resizing. Defaults to false. Opt individual columns out with
   * `ColumnDef.enableResizing`, and set initial/min/max widths with `size`,
   * `minSize`, and `maxSize`. Only leaf columns expose resize handles.
   */
  enableColumnResizing?: boolean
  /**
   * Opt-in sticky headers. Renders the table inside a single scroll viewport
   * so header cells stick to the top while the body scrolls.
   * Offsets support up to two stacked header rows (grouped headers).
   */
  stickyHeader?: boolean
  /**
   * Maximum height of the table's scroll viewport.
   * Only applies when `stickyHeader` is enabled.
   */
  maxHeight?: CSSProperties['maxHeight']
  /**
   * Opt-in row pinning state (TanStack `RowPinningState`). Only bottom-pinned
   * rows are rendered: they appear in a `<tfoot>` whose cells stick to the
   * bottom of the scroll viewport (`stickyHeader` is required for sticking).
   * Pin rows by appending them to `data` and listing their `getRowId` ids in
   * `rowPinning.bottom`. Only a single bottom-pinned row is supported — if
   * multiple ids are passed, only the last (bottom-most) row is rendered;
   * without accumulated offsets multiple rows would overlap at `bottom: 0`.
   * `keepPinnedRows` is left at its default (`true`), so
   * pinned rows survive pagination and filtering.
   */
  rowPinning?: RowPinningState
  /**
   * Callback for when row pinning changes.
   */
  onRowPinningChange?: OnChangeFn<RowPinningState>
  /**
   * Whether rows can be pinned. See TanStack `enableRowPinning`.
   */
  enableRowPinning?: boolean | ((row: Row<TData>) => boolean)
}

export const DataTable = function DataTable<TData>({
  data = [],
  columns,
  size = 'normal',
  variant = 'default',
  paginationProps,
  getRowClassName,
  onRowClick,
  getRowLink,
  disableHighlightOnHover = false,
  className,
  currentSorting,
  currentRowSelection,
  onSortingChange: externalOnSortingChange,
  enableRowSelection = false,
  onRowSelectionChange: externalOnRowSelectionChange,
  enableExpanding = false,
  getRowCanExpand,
  getRowCanSelect,
  getIsRowDisabled,
  initiallyExpandAllRows = false,
  currentExpanded,
  onExpandedChange: externalOnExpandedChange,
  renderSubComponent,
  getSubRows,
  enableColumnResizing = false,
  getRowId,
  visibleColumns,
  columnPinning = { left: [], right: [] },
  manualSorting = true,
  stickyHeader = false,
  maxHeight,
  rowPinning,
  onRowPinningChange: externalOnRowPinningChange,
  enableRowPinning
}: DataTableProps<TData>) {
  const tableColumns = useMemo(() => {
    // Start with the base columns
    let cols = withGrowMinSize(columns)

    // If row selection is enabled, add a checkbox column at the beginning
    if (enableRowSelection) {
      cols = [
        {
          id: 'select',
          header: ({ table }: { table: TanstackTable<TData> }) => {
            const handleToggleAll = () => {
              table.toggleAllRowsSelected()
            }

            return (
              <Checkbox
                checked={table.getIsSomeRowsSelected() ? 'indeterminate' : table.getIsAllRowsSelected()}
                onCheckedChange={handleToggleAll}
                aria-label="Select all rows"
              />
            )
          },
          cell: ({ row }: { row: Row<TData> }) => {
            return (
              <Checkbox
                checked={row.getIsSelected()}
                disabled={!row.getCanSelect()}
                onCheckedChange={row.getToggleSelectedHandler()}
                aria-label="Select row"
                onClick={(e: React.MouseEvent) => e.stopPropagation()}
              />
            )
          },
          size: 50,
          enableResizing: false
        },
        ...cols
      ]
    }

    if (enableExpanding) {
      const isTree = !!getSubRows

      if (isTree) {
        const firstDataColIndex = 0
        const firstCol = cols[firstDataColIndex]
        const originalCell = firstCol.cell

        cols[firstDataColIndex] = {
          ...firstCol,
          cell: (info: any) => {
            const { row } = info
            const indent = row.depth > 0 ? { paddingLeft: `calc(${row.depth} * var(--cn-layout-2xl))` } : undefined

            const originalContent = typeof originalCell === 'function' ? originalCell(info) : info.getValue()

            return (
              <div style={indent} data-depth={row.depth} className="flex items-center gap-cn-sm">
                <span className="inline-flex w-5 shrink-0 justify-center">
                  {row.getCanExpand() ? (
                    <Button
                      onClick={(e: React.MouseEvent) => {
                        e.stopPropagation()
                        row.toggleExpanded()
                      }}
                      aria-label="Toggle Row Expanded"
                      variant="ghost"
                      size="xs"
                      iconOnly
                      role="button"
                    >
                      <IconV2 name={row.getIsExpanded() ? 'nav-arrow-down' : 'nav-arrow-right'} size="2xs" />
                    </Button>
                  ) : null}
                </span>
                <span className="min-w-0">{originalContent}</span>
              </div>
            )
          }
        }
      } else {
        cols = [
          {
            id: 'expander',
            header: () => null,
            enableHiding: false,
            cell: ({ row }: { row: Row<TData> }) => {
              return row.getCanExpand() ? (
                <Button
                  onClick={e => {
                    e.stopPropagation()
                    row.toggleExpanded()
                  }}
                  aria-label="Toggle Row Expanded"
                  variant="ghost"
                  size="xs"
                  iconOnly
                  role="button"
                  tooltipProps={{
                    content: 'Toggle Row Expanded'
                  }}
                >
                  <IconV2 name={row.getIsExpanded() ? 'nav-arrow-down' : 'nav-arrow-right'} size="2xs" />
                </Button>
              ) : null
            },
            size: 48,
            enableResizing: false
          },
          ...cols
        ]
      }
    }

    return cols
  }, [columns, enableRowSelection, enableExpanding, getSubRows])

  const tableOptions = useMemo<TableOptions<TData>>(
    () => ({
      data,
      columns: tableColumns,
      getCoreRowModel: getCoreRowModel(),

      getRowId: getRowId,
      // Manual (server-side) sorting
      manualSorting,
      getSortedRowModel: manualSorting ? undefined : getSortedRowModel(),
      // Use the external sorting change handler, we link it to the onSortingChange handler so we don't have to do shenanigans to figure out which column was clicked, and its sort state
      //  React table gives it to us directly
      onSortingChange: externalOnSortingChange,
      // Enable row selection if specified
      enableRowSelection: enableRowSelection
        ? (row: Row<TData>) => !getIsRowDisabled?.(row) && (getRowCanSelect?.(row) ?? true)
        : undefined,
      // Handle row selection changes
      onRowSelectionChange: externalOnRowSelectionChange,
      enableExpanding,
      onExpandedChange: externalOnExpandedChange,
      getRowCanExpand: enableExpanding
        ? (row: Row<TData>) => {
            if (getIsRowDisabled?.(row)) return false
            if (getRowCanExpand) return getRowCanExpand(row)
            if (getSubRows) return (row.subRows?.length ?? 0) > 0
            return true
          }
        : undefined,
      ...(getSubRows
        ? {
            getSubRows,
            getExpandedRowModel: getExpandedRowModel()
          }
        : {
            manualExpanding: true
          }),
      // Enable column resizing if specified
      enableColumnResizing,
      columnResizeMode: 'onChange',
      // Row pinning: controlled state when the prop is provided, uncontrolled otherwise.
      // keepPinnedRows stays at its TanStack default (true) so pinned rows
      // survive pagination and filtering.
      enableRowPinning,
      onRowPinningChange: externalOnRowPinningChange,
      // We pass the currentSorting, rowSelection, and expanded state so that react-table internally knows what state to maintain

      state: {
        sorting: currentSorting,
        rowSelection: currentRowSelection || {},
        expanded: currentExpanded ?? (initiallyExpandAllRows ? true : {}),
        columnPinning,
        ...(rowPinning !== undefined ? { rowPinning } : {})
      }
    }),
    [
      data,
      tableColumns,
      getRowId,
      externalOnSortingChange,
      enableRowSelection,
      getRowCanSelect,
      getIsRowDisabled,
      externalOnRowSelectionChange,
      enableExpanding,
      externalOnExpandedChange,
      getRowCanExpand,
      getSubRows,
      enableColumnResizing,
      currentSorting,
      currentRowSelection,
      initiallyExpandAllRows,
      currentExpanded,
      columnPinning,
      manualSorting,
      rowPinning,
      externalOnRowPinningChange,
      enableRowPinning
    ]
  )

  const table = useReactTable(tableOptions)

  // Set the visible columns
  useEffect(() => {
    if (!table || !visibleColumns) {
      return
    }

    const hideableColumns = table.getAllColumns()?.filter(column => column.getCanHide())

    if (hideableColumns) {
      hideableColumns.forEach(column => {
        column.toggleVisibility(visibleColumns?.includes(column.id) || false)
      })
    }
  }, [table, visibleColumns])

  const hasPinnedColumns = useMemo(
    () => Boolean(columnPinning?.left?.length || columnPinning?.right?.length),
    [columnPinning]
  )

  /**
   * Measured height of the first header row, used as the sticky `top` offset
   * for the second header row in grouped-header tables. The CSS variable
   * `--cn-table-header-row-h` provides a no-JS fallback until measured.
   */
  const [firstHeaderRowEl, setFirstHeaderRowEl] = useState<HTMLTableRowElement | null>(null)
  const [firstHeaderRowHeight, setFirstHeaderRowHeight] = useState<number | null>(null)

  useEffect(() => {
    if (!stickyHeader || !firstHeaderRowEl) return

    const measure = () => {
      const height = firstHeaderRowEl.getBoundingClientRect().height
      // Zero means the row is not laid out (hidden container) — keep the CSS variable fallback.
      if (height <= 0) return

      setFirstHeaderRowHeight(prev => (prev !== null && Math.abs(prev - height) < 0.5 ? prev : height))
    }

    measure()

    if (typeof ResizeObserver === 'undefined') return

    const observer = new ResizeObserver(measure)
    observer.observe(firstHeaderRowEl)
    return () => observer.disconnect()
  }, [stickyHeader, firstHeaderRowEl, tableColumns, data])

  const [headerSectionEl, setHeaderSectionEl] = useState<HTMLTableSectionElement | null>(null)
  const [headerMetrics, setHeaderMetrics] = useState<{ thead: number; leaf: number } | null>(null)

  useEffect(() => {
    if (!enableColumnResizing || !headerSectionEl) return

    const measure = () => {
      const thead = headerSectionEl.getBoundingClientRect().height
      if (thead <= 0) return

      const leafRow = headerSectionEl.querySelector('tr:last-child')
      const leaf = leafRow?.getBoundingClientRect().height ?? thead

      setHeaderMetrics(prev =>
        prev !== null && Math.abs(prev.thead - thead) < 0.5 && Math.abs(prev.leaf - leaf) < 0.5 ? prev : { thead, leaf }
      )
    }

    measure()

    if (typeof ResizeObserver === 'undefined') return

    const observer = new ResizeObserver(measure)
    observer.observe(headerSectionEl)
    return () => observer.disconnect()
  }, [enableColumnResizing, headerSectionEl, tableColumns, data])

  // With column resizing the table sits in a max-content overlay host, which would never fill the
  // container, leaving a grow column no free width to take. Make the host fill it in that case.
  const fillContainerWidth = enableColumnResizing && table.getVisibleLeafColumns().some(isGrowColumn)

  const rowPinningEnabled = rowPinning !== undefined
  // Bottom-pinned rows render in a tfoot; top pinning is accepted in state
  // but not rendered (no use case yet). When row pinning is off, the body
  // renders from the full row model exactly as before.
  // Bottom pinning supports a single row: with multiple ids all rows would
  // stick to `bottom: 0` and overlap, so only the last (bottom-most) id is
  // rendered. Offset accumulation for multi-row stacking is a follow-up.
  const bottomRows = rowPinningEnabled ? table.getBottomRows().slice(-1) : []
  const hasBottomRows = bottomRows.length > 0
  const bodyRows = rowPinningEnabled ? table.getCenterRows() : table.getRowModel().rows

  const resizingHeader = enableColumnResizing
    ? table.getLeafHeaders().find(header => header.column.getIsResizing())
    : undefined
  const resizeIndicatorOffset = resizingHeader ? resizingHeader.getStart() + resizingHeader.getSize() : 0
  const resizeIndicatorOnLeafRow = !!resizingHeader?.column.parent
  const resizeIndicatorHeight = resizeIndicatorOnLeafRow
    ? (headerMetrics?.leaf ?? 'var(--cn-table-header-min)')
    : (headerMetrics?.thead ?? 'var(--cn-table-header-min)')
  const resizeIndicatorTop =
    resizeIndicatorOnLeafRow && headerMetrics ? Math.max(0, headerMetrics.thead - headerMetrics.leaf) : 0
  const resizeIndicatorRef = useRef<HTMLDivElement>(null)
  const columnSizing = table.getState().columnSizing

  useLayoutEffect(() => {
    const indicator = resizeIndicatorRef.current
    if (!indicator || !resizingHeader || !headerSectionEl) return

    const handle = Array.from(headerSectionEl.querySelectorAll<HTMLElement>('[data-column-resizer]')).find(
      candidate => candidate.dataset.columnId === resizingHeader.column.id
    )
    const cell = handle?.closest('th')
    const tableElement = cell?.closest('table')
    if (!cell || !tableElement) return

    const cellRect = cell.getBoundingClientRect()
    const tableRect = tableElement.getBoundingClientRect()
    if (cellRect.width <= 0) return

    const renderedBoundary = cellRect.right - tableRect.left
    indicator.style.transform = `translate(${renderedBoundary - 1}px, ${resizeIndicatorTop}px)`
  }, [columnSizing, headerSectionEl, resizeIndicatorTop, resizingHeader])

  const [viewportEl, setViewportEl] = useState<HTMLElement | null>(null)
  const [spacerRowEl, setSpacerRowEl] = useState<HTMLTableRowElement | null>(null)
  const spacerHeight = useSpacerHeight({
    viewportEl,
    spacerRowEl,
    enabled: rowPinningEnabled && hasBottomRows
  })

  const renderRow = (row: Row<TData>, vertical?: StickyCellVertical) => {
    const isPinned = !!vertical
    return (
      <Fragment key={row.id}>
        <Table.Row
          className={cn({ 'cn-table-v2-row-pinned': isPinned }, getRowClassName?.(row))}
          data-pinned={isPinned ? 'bottom' : undefined}
          onClick={onRowClick && !getIsRowDisabled?.(row) ? () => onRowClick(row.original, row.index) : undefined}
          to={getRowLink && !getIsRowDisabled?.(row) ? getRowLink(row.original, row.index) : undefined}
          selected={enableRowSelection ? row.getIsSelected() : undefined}
          disabled={getIsRowDisabled?.(row)}
        >
          {row.getVisibleCells().map(cell => {
            const column = cell.column
            return (
              <Table.Cell
                key={cell.id}
                // Temporary fix to prevent text bleeding in cell when it is pinned
                className={cn({ 'cn-table-v2-cell-pinned': column.getIsPinned() })}
                liftContent={column.columnDef.meta?.cellHover}
                style={{
                  ...getStickyCellStyles<TData>({ column, vertical }),
                  ...getColumnSizeStyle(column, column.getSize())
                }}
              >
                {flexRender(cell.column.columnDef.cell, cell.getContext())}
              </Table.Cell>
            )
          })}
        </Table.Row>
        {row.getIsExpanded() && renderSubComponent && !getSubRows && (
          <Table.Row className="bg-cn-2">
            <Table.Cell className="bg-transparent"></Table.Cell>
            <Table.Cell className="bg-transparent" colSpan={row.getAllCells().length - 1}>
              {renderSubComponent({ row })}
            </Table.Cell>
          </Table.Row>
        )}
      </Fragment>
    )
  }

  return (
    <Table.Root
      className={className}
      /* If there are pinned columns, we need to set the table to fixed layout to prevent columns
       *  from resizing based on their content.
       */
      tableClassName={cn({ 'table-fixed': hasPinnedColumns })}
      style={enableColumnResizing ? { minWidth: table.getTotalSize() } : undefined}
      fillOverlayHost={fillContainerWidth}
      size={size}
      variant={variant}
      disableHighlightOnHover={disableHighlightOnHover}
      paginationProps={paginationProps}
      stickyHeader={stickyHeader}
      maxHeight={maxHeight}
      viewportRef={stickyHeader ? setViewportEl : undefined}
      overlay={
        enableColumnResizing ? (
          resizingHeader ? (
            <div
              ref={resizeIndicatorRef}
              className="cn-table-v2-column-resize-indicator"
              data-column-resize-indicator=""
              style={{
                height: resizeIndicatorHeight,
                transform: `translate(${resizeIndicatorOffset - 1}px, ${resizeIndicatorTop}px)`
              }}
            />
          ) : null
        ) : undefined
      }
    >
      <Table.Header ref={enableColumnResizing ? setHeaderSectionEl : undefined}>
        {(() => {
          const headerGroups = table.getHeaderGroups()
          const totalHeaderRows = headerGroups.length
          const hasGroupedHeaders = totalHeaderRows > 1

          return headerGroups.map((headerGroup, rowIdx) => (
            <Table.Row
              key={headerGroup.id}
              data-header-depth={rowIdx}
              ref={stickyHeader && rowIdx === 0 ? setFirstHeaderRowEl : undefined}
            >
              {headerGroup.headers.map(header => {
                const column = header.column
                const meta = column.columnDef.meta
                const isLeafColumn = column.columns.length === 0
                /**
                 * A top-level leaf column when other top-level columns are groups.
                 * TanStack inserts a placeholder header for it at each shallower
                 * depth, and renders the real header at the deepest depth.
                 * We instead render the real header once at row 0 with a vertical
                 * rowSpan, mirroring the typical grouped-header UI.
                 */
                const isFloatingTopLevelLeaf = hasGroupedHeaders && isLeafColumn && !column.parent

                if (isFloatingTopLevelLeaf) {
                  if (rowIdx > 0) return null
                } else if (header.isPlaceholder) {
                  return null
                }

                const rowSpan = isFloatingTopLevelLeaf ? totalHeaderRows : 1
                const canSort = column.getCanSort()
                const isGroupHeaderCell = meta?.isGroupHeader ?? !isLeafColumn

                return (
                  <Table.Head
                    colSpan={header.colSpan}
                    rowSpan={rowSpan > 1 ? rowSpan : undefined}
                    key={header.id}
                    data-header-depth={rowIdx}
                    data-sticky={stickyHeader ? 'top' : undefined}
                    className={cn(
                      // Temporary fix to prevent text bleeding in header when it is pinned
                      { 'cn-table-v2-cell-pinned': header.column.getIsPinned() },
                      meta?.headerClassName,
                      isGroupHeaderCell && 'cn-table-v2-head-group',
                      isLeafColumn && !isGroupHeaderCell && 'cn-table-v2-head-leaf'
                    )}
                    sortable={canSort}
                    sortDirection={canSort ? column.getIsSorted() || false : undefined}
                    onClick={canSort ? column.getToggleSortingHandler() : undefined}
                    style={{
                      ...getColumnSizeStyle(column, header.getSize()),
                      ...getStickyCellStyles<TData>({
                        column,
                        vertical: stickyHeader
                          ? {
                              edge: 'top',
                              offset: rowIdx === 0 ? 0 : (firstHeaderRowHeight ?? 'var(--cn-table-header-row-h)')
                            }
                          : undefined
                      })
                    }}
                    resizeHandle={
                      enableColumnResizing && isLeafColumn && column.getCanResize() && !isGrowColumn(column) ? (
                        <ColumnResizeHandle header={header} table={table} />
                      ) : undefined
                    }
                  >
                    {flexRender(column.columnDef.header, header.getContext())}
                  </Table.Head>
                )
              })}
            </Table.Row>
          ))
        })()}
      </Table.Header>
      <Table.Body>
        {bodyRows.map(row => renderRow(row))}
        {rowPinningEnabled && hasBottomRows && (
          <tr aria-hidden="true" className="cn-table-v2-row cn-table-v2-spacer-row" ref={setSpacerRowEl}>
            <Table.Cell
              className="cn-table-v2-spacer-cell"
              colSpan={table.getVisibleLeafColumns().length}
              style={{ height: spacerHeight > 0 ? spacerHeight : undefined, padding: 0 }}
            />
          </tr>
        )}
      </Table.Body>
      {rowPinningEnabled && hasBottomRows && (
        <Table.Footer>{bottomRows.map(row => renderRow(row, { edge: 'bottom', offset: 0 }))}</Table.Footer>
      )}
    </Table.Root>
  )
}

const DEFAULT_COLUMN_MIN_SIZE = 20

function ColumnResizeHandle<TData>({ header, table }: { header: Header<TData, unknown>; table: TanstackTable<TData> }) {
  const column = header.column
  const resizeHandler = header.getResizeHandler()
  const size = column.getSize()
  const minSize = column.columnDef.minSize ?? DEFAULT_COLUMN_MIN_SIZE
  const maxSize = column.columnDef.maxSize
  const isResizing = column.getIsResizing()

  const isolateAndResize = (event: MouseEvent | TouchEvent) => {
    event.stopPropagation()

    const ownerDocument = event.currentTarget.ownerDocument
    const headerCell = event.currentTarget.closest('th')
    const isTouch = 'touches' in event
    const endEvent = isTouch ? 'touchend' : 'mouseup'

    const suppressGeneratedClick = () => {
      if (!headerCell) return

      const suppressClick = (clickEvent: globalThis.MouseEvent) => {
        clickEvent.preventDefault()
        clickEvent.stopPropagation()
        clickEvent.stopImmediatePropagation()
      }

      headerCell.addEventListener('click', suppressClick, { capture: true, once: true })
      ownerDocument.defaultView?.setTimeout(
        () => headerCell.removeEventListener('click', suppressClick, true),
        isTouch ? 500 : 0
      )
    }

    ownerDocument.addEventListener(endEvent, suppressGeneratedClick, { once: true })
    resizeHandler(event)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const step = event.shiftKey ? 50 : 10
    let nextSize: number | undefined

    switch (event.key) {
      case 'ArrowLeft':
        nextSize = Math.max(minSize, size - step)
        break
      case 'ArrowRight':
        nextSize = maxSize == null ? size + step : Math.min(maxSize, size + step)
        break
      default:
        return
    }

    event.preventDefault()
    event.stopPropagation()

    if (nextSize === size) return

    table.setColumnSizing(prev => ({
      ...prev,
      [column.id]: nextSize as number
    }))
  }

  return (
    <button
      type="button"
      role="slider"
      aria-label={`Resize ${column.id} column`}
      aria-valuenow={size}
      aria-valuemin={minSize}
      aria-valuemax={maxSize}
      data-column-resizer=""
      data-column-id={column.id}
      data-resizing={isResizing || undefined}
      className="cn-table-v2-column-resizer"
      onMouseDown={isolateAndResize}
      onTouchStart={isolateAndResize}
      onClick={event => event.stopPropagation()}
      onKeyDown={handleKeyDown}
    />
  )
}
