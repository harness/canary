import { FC } from 'react'

import { Chat } from '@/components'

/**
 * Preview of the simple Chat.* column in its empty state: Chat.EmptyState above Chat.Input. It
 * takes no props and is sized to the page below the page navigation.
 *
 * @whenToUse Previewing Chat.EmptyState in docs or stories.
 * @whenToNotUse A real chat surface. It has fixed content and no behaviour.
 */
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
