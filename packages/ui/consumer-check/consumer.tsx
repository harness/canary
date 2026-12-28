/**
 * Consumer-side type check. Compiled against the BUILT `dist/*.d.ts`, the way platformUI sees @harnessio/ui.
 * Run with `pnpm check:consumer-types` (after `pnpm build:ci`). Not shipped, not bundled.
 *
 * Valid usage must compile. Each `@ts-expect-error` proves a prop is really typed:
 * if the built types regress to `any` (e.g. a dangling import in dist/*.d.ts), the line stops erroring and this file fails.
 */

import {
  Button,
  Drawer,
  getIsMarkdown,
  Skeleton,
  Tag,
  type DataTableProps,
  type DiffViewerProps,
  type MarkdownViewerProps,
  type MessageBubbleMarkdownProps
} from '@harnessio/ui/components'
import { ChatDiffViewer } from '@harnessio/ui/components/chat-diff-viewer'
import { ChatPreviewWrapper } from '@harnessio/ui/components/chat-preview-wrapper'
import { DataTable } from '@harnessio/ui/components/data-table'
import { DateRangeV2 } from '@harnessio/ui/components/date-range-v2'
import { DiffModeEnum as DiffModeEnumOnly } from '@harnessio/ui/components/diff-mode-enum'
import { DiffModeEnum, DiffViewer } from '@harnessio/ui/components/diff-viewer'
import { MarkdownViewer } from '@harnessio/ui/components/markdown-viewer'
import { MessageBubble } from '@harnessio/ui/components/message-bubble'
import { Resizable } from '@harnessio/ui/components/resizable'

const tableProps: DataTableProps<{ name: string }> = { data: [{ name: 'example' }], columns: [] }
const markdownProps: MarkdownViewerProps = { source: '# Hello' }
const diffProps: DiffViewerProps = { oldCode: 'old', newCode: 'new', diffViewMode: DiffModeEnum.Split }
const messageBubbleMarkdownProps: MessageBubbleMarkdownProps = { children: '**Hello**' }
export const isMarkdown = getIsMarkdown('markdown')
export const diffMode = DiffModeEnumOnly.Unified
export const dataTable = <DataTable {...tableProps} />
export const dataTableColumnFilter = DataTable.ColumnFilter
export const dateRange = DateRangeV2
export const resizable = (
  <Resizable.PanelGroup direction="horizontal">
    <Resizable.Panel />
    <Resizable.Handle />
  </Resizable.PanelGroup>
)

export const Valid = () => (
  <>
    <Button variant="primary" size="md">
      Save
    </Button>
    <MarkdownViewer {...markdownProps} onCheckboxChange={source => source.toUpperCase()} />
    <DiffViewer {...diffProps} />
    <ChatDiffViewer data="" />
    <ChatPreviewWrapper />
    <MessageBubble.Markdown {...messageBubbleMarkdownProps} />
    <Tag value="env" theme="blue" />
    <Skeleton.Box height="50vh" />
    <Skeleton.List linesCount={3} hasActions />
    <Drawer.Root open>
      <Drawer.Content size="xs">
        <Drawer.Body scrollable>content</Drawer.Body>
      </Drawer.Content>
    </Drawer.Root>
  </>
)

export const MustFail = () => (
  <>
    {/* @ts-expect-error unknown variant value */}
    <Button variant="not-a-variant">x</Button>
    {/* @ts-expect-error status names are not tag themes */}
    <Tag value="x" theme="success" />
    {/* @ts-expect-error Skeleton.Box height accepts only a CSS string or numeric pixel value */}
    <Skeleton.Box height />
    {/* @ts-expect-error unknown prop on Skeleton.List (was `any` before the d.ts import fix) */}
    <Skeleton.List notAProp />
    {/* @ts-expect-error wrong type for a Drawer.Body prop (was `any` before the d.ts import fix) */}
    <Drawer.Body scrollable="yes">x</Drawer.Body>
    {/* @ts-expect-error ChatDiffViewer data must be a string */}
    <ChatDiffViewer data={42} />
    {/* @ts-expect-error DiffViewer oldCode must be a string */}
    <DiffViewer oldCode={42} newCode="new" />
    {/* @ts-expect-error MessageBubble.Markdown children must be a string */}
    <MessageBubble.Markdown>{42}</MessageBubble.Markdown>
  </>
)
