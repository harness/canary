import { useRef, useState } from 'react'

import { Button } from './button'
import { IconV2 } from './icon-v2/icon-v2'
import { Text } from './text'

/**
 * Placeholder collapsible chat side panel: a "Chat" text that collapses to a narrow rail with an
 * expand button. It takes no props and has no conversation, messages or input.
 *
 * @whenToUse Reserving collapsible panel space while a chat is being built. Nothing in the library uses it yet.
 * @whenToNotUse A real chat panel. Build the Harness AI chat panel from MessageBubble, Reasoning and PromptInput, as the ai-chat pattern describes.
 */
export const ChatV2 = () => {
  const [collapsed, setCollapsed] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  // Optional: Scroll to top when expanding
  const handleToggle = () => {
    setCollapsed(isCollapsed => {
      const next = !isCollapsed
      if (!next && containerRef.current) {
        containerRef.current.scrollTo({ top: 0, behavior: 'smooth' })
      }
      return next
    })
  }

  return (
    <div
      ref={containerRef}
      className="h-full border-r bg-cn-2 p-cn-container"
      style={{
        width: collapsed ? '80px' : '412px',
        transition: 'width 0.3s cubic-bezier(0.4,0,0.2,1)'
      }}
    >
      {collapsed ? (
        <div className="flex h-full items-end justify-center">
          <Button variant="transparent" size="sm" iconOnly tooltipProps={{ content: 'Expand' }} onClick={handleToggle}>
            <IconV2 name="expand-sidebar" skipSize />
          </Button>
        </div>
      ) : (
        <Text>Chat</Text>
      )}
    </div>
  )
}
