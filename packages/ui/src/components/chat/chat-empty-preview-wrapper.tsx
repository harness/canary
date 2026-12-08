import { FC } from 'react'

import { Chat } from './chat'

export const ChatEmptyPreviewWrapper: FC = () => {
  return (
    <div className="h-[calc(100vh-var(--cn-page-nav-full-height))] border-r border-cn-3">
      <Chat.Root>
        <Chat.Body>
          <Chat.EmptyState />
        </Chat.Body>
        <Chat.Footer>
          <Chat.Input />
        </Chat.Footer>
      </Chat.Root>
    </div>
  )
}
