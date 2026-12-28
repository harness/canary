import { ComponentType } from 'react'

import { lazyWithLoader } from '../lazy-with-loader'
import type { ChatDiffViewerProps } from './chat-diff-viewer'

export const ChatDiffViewer: ComponentType<ChatDiffViewerProps> = lazyWithLoader(
  () => import('./chat-diff-viewer').then(module => ({ default: module.ChatDiffViewer })),
  'ChatDiffViewer'
)

export type { ChatDiffViewerProps } from './chat-diff-viewer'
