import { MarkdownViewer, MarkdownViewerProps } from '@components/markdown-viewer'
import { cn } from '@utils/cn'

import { MessageBubbleBase } from './message-bubble'

export type {
  MessageBubbleContentProps,
  MessageBubbleFooterProps,
  MessageBubbleRootProps,
  MessageBubbleTextProps
} from './message-bubble'

export interface MessageBubbleMarkdownProps extends Omit<MarkdownViewerProps, 'source'> {
  children: string
}

const MessageBubbleMarkdown = ({ children, className, ...props }: MessageBubbleMarkdownProps) => {
  return (
    <MarkdownViewer variant="sm" markdownClassName={cn('bg-transparent', className)} source={children} {...props} />
  )
}

MessageBubbleMarkdown.displayName = 'MessageBubbleMarkdown'

export const MessageBubble = {
  ...MessageBubbleBase,
  Markdown: MessageBubbleMarkdown
}
