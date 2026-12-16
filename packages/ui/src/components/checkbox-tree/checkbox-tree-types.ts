import type * as React from 'react'

import type { IconV2NamesType } from '../icon-v2'

/** Selection state of a single node, derived from its leaf descendants. */
export type NodeState = 'checked' | 'unchecked' | 'indeterminate'

/** A node's structural record in the selection registry. */
export type RegistryEntry = {
  parentId?: string
  childIds: string[]
  isLeaf: boolean
}

/** The tree-structure registry keyed by node id. */
export type Registry = Map<string, RegistryEntry>

/** Value provided by `CheckboxTree.Root` to all descendant nodes. */
export type CheckboxTreeContextValue = {
  disabled?: boolean
  /** Whether groups render their leaf-descendant count. */
  showCount?: boolean
  expandedIds: string[]
  setExpandedIds: React.Dispatch<React.SetStateAction<string[]>>
  register: (id: string, parentId: string | undefined, isLeaf: boolean) => void
  unregister: (id: string) => void
  getNodeState: (id: string) => NodeState
  /** Number of leaf descendants beneath a node. */
  getLeafCount: (id: string) => number
  setNodeChecked: (id: string, checked: boolean) => void
  getRootState: () => NodeState
  setAllChecked: (checked: boolean) => void
}

/**
 * Provides the current parent id and nesting depth to descendant Group/Item nodes.
 * `Root` seeds this with `parentId: undefined` and `level: 0`.
 */
export type ParentContextValue = {
  parentId?: string
  level: number
}

/**
 * A tree of checkboxes where groups expand and collapse. Checking a group selects every item under it,
 * and a group shows a partial state when only some of its items are selected. Selection is controlled
 * and holds item ids only, never group ids.
 *
 * @whenToUse Let the user pick several items from a nested list, such as resources grouped by type.
 * @whenToNotUse A flat list of options (use Checkbox), or choosing exactly one (use Radio).
 */
export interface CheckboxTreeRootProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Ids of the selected items. Groups never appear here. Controlled: update it from `onSelectionChange`. */
  selectedIds: string[]
  /** Called with the new list of selected item ids whenever the selection changes. */
  onSelectionChange: (ids: string[]) => void
  /** Ids of the groups that start expanded. Later changes are ignored; the user expands and collapses groups. */
  defaultExpandedIds?: string[]
  /** Show a "Select All" row at the top that selects or clears every item. Defaults to false. */
  showSelectAll?: boolean
  /** Label of the "Select All" row. Defaults to "Select All". */
  selectAllLabel?: string
  /** Show the number of items under each group next to its label, such as "Resources (16)". Defaults to false. */
  showCount?: boolean
  /** Disables every group and item in the tree. */
  disabled?: boolean
  /** Do not use. Use the component's own props; if they can't do it, report the gap to the design system team. */
  className?: string
  /** CheckboxTree.Group and CheckboxTree.Item elements. */
  children?: React.ReactNode
}

/**
 * An expandable group of items in a CheckboxTree, with its own checkbox that selects all items under it.
 *
 * @whenToUse Group related items, or nest groups inside groups.
 * @whenToNotUse A single selectable entry (use CheckboxTree.Item).
 */
export interface CheckboxTreeGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Unique id of the group among all groups and items in the tree. Used for `defaultExpandedIds`. */
  id: string
  /** Group label. When it is not a string, the checkbox is named by `id` for screen readers. */
  label: React.ReactNode
  /** Disables this group and everything under it. */
  disabled?: boolean
  /** Icon rendered before the group label. Defaults to `folder`. */
  icon?: IconV2NamesType
  /** Do not use. Use the component's own props; if they can't do it, report the gap to the design system team. */
  className?: string
  /** CheckboxTree.Group and CheckboxTree.Item elements nested under this group. */
  children?: React.ReactNode
}

/**
 * A selectable entry in a CheckboxTree. Its id is what appears in `selectedIds`.
 *
 * @whenToUse Each selectable entry in the tree, directly under the root or inside a group.
 * @whenToNotUse A collection of entries (use CheckboxTree.Group), or a checkbox outside a tree (use Checkbox).
 */
export interface CheckboxTreeItemProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Unique id of the item among all groups and items in the tree. This is the value reported in `selectedIds`. */
  id: string
  /** Item label. When it is not a string, the checkbox is named by `id` for screen readers. */
  label: React.ReactNode
  /** Disables this item. */
  disabled?: boolean
  /** Do not use. Use the component's own props; if they can't do it, report the gap to the design system team. */
  className?: string
}
