import { ComponentType, ReactElement } from 'react'

import { lazyWithLoader } from '../lazy-with-loader'
import type { DataTableColumnFilterDropdownProps, DataTableProps } from './index'

const DataTableRoot = lazyWithLoader(
  () => import('./index').then(module => ({ default: module.DataTable })),
  'DataTable'
) as <TData>(props: DataTableProps<TData>) => ReactElement

const ColumnFilter: ComponentType<DataTableColumnFilterDropdownProps> = lazyWithLoader(
  () => import('./index').then(module => ({ default: module.DataTable.ColumnFilter })),
  'DataTableColumnFilter'
)

export const DataTable = Object.assign(DataTableRoot, { ColumnFilter })

export type { DataTableColumnFilterDropdownProps, DataTableProps } from './index'
