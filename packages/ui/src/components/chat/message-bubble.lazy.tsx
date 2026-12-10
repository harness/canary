import { ComponentType } from 'react'

import { lazyWithLoader } from '../lazy-with-loader'
import { MessageBubbleBase } from './message-bubble'
import type { MessageBubbleMarkdownProps } from './message-bubble-with-markdown'

const MessageBubbleMarkdown: ComponentType<MessageBubbleMarkdownProps> = lazyWithLoader(
  () => import('./message-bubble-with-markdown').then(module => ({ default: module.MessageBubble.Markdown })),
  'MessageBubbleMarkdown'
)

export const MessageBubble = {
  ...MessageBubbleBase,
  Markdown: MessageBubbleMarkdown
}

export type { MessageBubbleMarkdownProps } from './message-bubble-with-markdown'
export type {
  MessageBubbleContentProps,
  MessageBubbleFooterProps,
  MessageBubbleRootProps,
  MessageBubbleTextProps
} from './message-bubble'
