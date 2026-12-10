import { ComponentType } from 'react'

import { lazyWithLoader } from '../lazy-with-loader'
import type { MarkdownViewerProps } from './index'

export const MarkdownViewer: ComponentType<MarkdownViewerProps> = lazyWithLoader(
  () => import('./index').then(module => ({ default: module.MarkdownViewer })),
  'MarkdownViewer'
)

export { getIsMarkdown } from './get-is-markdown'
export type { MarkdownViewerPlugin, MarkdownViewerProps } from './index'
