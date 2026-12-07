import '@tanstack/react-table'

declare module '@tanstack/react-table' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData, TValue> {
    /** Additional class names applied to the header cell */
    headerClassName?: string
    /** When true, applies group-header styling (auto-detected when column has nested `columns`) */
    isGroupHeader?: boolean
    /**
     * Makes this leaf column take the table's remaining width. Its header and body cells render
     * with `width: auto` and no `max-width`; `minSize` (falling back to `size`) is kept as the
     * minimum width and `maxSize` is ignored.
     *
     * - The column's resize handle is hidden (its width follows the free space).
     * - Ignored for pinned columns, whose sticky offsets are computed from the configured size.
     * - Several grow columns share the remaining width between them.
     */
    grow?: boolean
    /**
     * Lets this column's cell content receive hover (e.g. a tooltip on truncated text) in rows that
     * have a link (`getRowLink`). By default the row link overlay sits over the cell content and
     * swallows the pointer.
     *
     * With this on, the content is stacked above the overlay and a plain click on it is forwarded
     * to the row link, modifier keys included, so navigation and `onRowClick` still work.
     * Middle-click and the context menu on the content act on the content, not the row link.
     * Nested links, buttons and inputs keep their own click. Has no effect without `getRowLink`.
     */
    cellHover?: boolean
  }
}
