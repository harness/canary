import { ChangeEvent, FC, HTMLAttributes, KeyboardEvent, PropsWithChildren, ReactNode, RefObject } from 'react'

import { cn } from '@utils/cn'

import { Button } from '../button'
import { IconV2 } from '../icon-v2/icon-v2'
import { Illustration } from '../illustration/illustration'
import { Input } from '../input'
import { Text } from '../text'

/**
 * Outer frame of a simple chat column: full height, at most 460px wide, with the page background.
 * Only `children` is used; other HTML attributes are ignored.
 *
 * @whenToUse A compact chat column that stacks Chat.Header, Chat.Body and Chat.Footer.
 * @whenToNotUse For the Harness AI chat panel. Build that conversation from MessageBubble, Reasoning and PromptInput, as the ai-chat pattern describes.
 *
 * @deprecated Use MessageBubble, Reasoning and PromptInput to build the conversation, as the ai-chat pattern describes.
 */
const Root: FC<PropsWithChildren<HTMLAttributes<HTMLElement>>> = ({ children }) => {
  return <div className="flex size-full max-w-[460px] flex-col bg-cn-1">{children}</div>
}

/**
 * Sticky chat header with the fixed title "Harness AI" and a Close button.
 *
 * @whenToUse The top of a Chat.Root column that only needs a title and a close button.
 * @whenToNotUse For the Harness AI chat panel. Build that conversation from MessageBubble, Reasoning and PromptInput, as the ai-chat pattern describes.
 *
 * @deprecated Use MessageBubble, Reasoning and PromptInput to build the conversation, as the ai-chat pattern describes.
 */
const Header: FC<{
  /** Called when the user presses the Close button. */
  onClose: () => void
}> = ({ onClose }) => {
  return (
    <div className="sticky top-0 flex items-center justify-between bg-cn-1 px-cn-xl py-cn-md">
      <Text variant="heading-hero">Harness AI</Text>
      <Button size="sm" iconOnly variant="ghost" onClick={onClose} ignoreIconOnlyTooltip>
        <IconV2 name="xmark" />
        <span className="sr-only">Close</span>
      </Button>
    </div>
  )
}

/**
 * Scrolling message area that fills the space between Chat.Header and Chat.Footer. Only `children`
 * is used; other HTML attributes are ignored.
 *
 * @whenToUse Holds Chat.Message, Chat.Typing, Chat.Separator and Chat.EmptyState items.
 * @whenToNotUse For the Harness AI chat panel. Build that conversation from MessageBubble, Reasoning and PromptInput, as the ai-chat pattern describes.
 *
 * @deprecated Use MessageBubble, Reasoning and PromptInput to build the conversation, as the ai-chat pattern describes.
 */
const Body: FC<PropsWithChildren<HTMLAttributes<HTMLElement>>> = ({ children }) => {
  return (
    // TODO: replace gap-y-[28px] with proper values from the design system once available
    <div className="scrollbar-hidden flex flex-1 flex-col gap-y-[28px] overflow-y-auto overflow-x-hidden px-cn-xl py-cn-xs">
      {children}
    </div>
  )
}

/**
 * Sticky area pinned to the bottom of the chat column. Only `children` is used; other HTML
 * attributes are ignored.
 *
 * @whenToUse Holds Chat.Input at the bottom of a Chat.Root column.
 * @whenToNotUse For the Harness AI chat panel. Build that conversation from MessageBubble, Reasoning and PromptInput, as the ai-chat pattern describes.
 *
 * @deprecated Use MessageBubble, Reasoning and PromptInput to build the conversation, as the ai-chat pattern describes.
 */
const Footer: FC<PropsWithChildren<HTMLAttributes<HTMLElement>>> = ({ children }) => {
  return <div className="sticky bottom-0 z-10 bg-cn-1 px-cn-xl py-cn-sm">{children}</div>
}

interface MessageProps extends PropsWithChildren<HTMLAttributes<HTMLElement>> {
  /** Set for the user's own message. It is right-aligned in a tinted bubble with no avatar. Leave unset for the AI's reply. */
  self?: boolean
  /** Avatar shown beside the AI's reply. Defaults to the chat avatar illustration. Ignored when `self` is set. */
  avatar?: ReactNode
  /** Row of controls shown under the message, such as copy or feedback buttons. */
  actions?: ReactNode
  /** The message content. */
  children?: ReactNode
}

/**
 * One message in the conversation: the user's own (`self`) or the AI's reply with an avatar.
 *
 * @whenToUse A message inside Chat.Body of a simple Chat.Root column.
 * @whenToNotUse For the Harness AI chat panel. Build that conversation from MessageBubble, Reasoning and PromptInput, as the ai-chat pattern describes.
 *
 * @deprecated Use MessageBubble, Reasoning and PromptInput to build the conversation, as the ai-chat pattern describes.
 */
const Message: FC<MessageProps> = ({ self, avatar, actions, children }) => {
  return (
    <div
      className={cn('flex gap-x-cn-sm content-center items-start', {
        'place-content-end': self
      })}
    >
      {!self && (
        <div className="mt-cn-4xs">
          {avatar ? avatar : <Illustration size={16} name="chat-avatar" themeDependent />}
        </div>
      )}
      <div
        className={cn('flex flex-col gap-cn-sm', {
          'w-[85%] items-end': self,
          'w-full': !self
        })}
      >
        <div
          className={cn('text-cn-size-2 text-cn-1 leading-cn-20', {
            'px-cn-sm py-cn-xs bg-cn-gray-secondary rounded-[8px_8px_2px_8px]': self
          })}
        >
          {children}
        </div>
        {actions && <div className="mt-cn-3xs flex items-center gap-cn-3xs">{actions}</div>}
      </div>
    </div>
  )
}

/**
 * Inline code chip for a short code term inside a message.
 *
 * @whenToUse A short identifier, command or value in the middle of a sentence.
 * @whenToNotUse A multi-line code block the user will copy. This chip is styled for short inline text. Also not for a sentence or example text in help copy outside a chat, such as inside an Alert: use Text for that.
 */
const CodeBlock: FC<
  PropsWithChildren<{
    /** Do not use. Use the component's own props; if they can't do it, report the gap to the design system team. */
    className?: string
  }>
> = ({ children, className }) => {
  return (
    <code
      className={cn(
        'inline-block rounded-[3px] border border-cn-2 bg-cn-gray-secondary px-cn-2xs text-cn-size-2 leading-cn-20',
        className
      )}
    >
      {children}
    </code>
  )
}

interface TypingProps {
  /** Avatar shown beside the typing dot. Defaults to the chat avatar illustration. */
  avatar?: ReactNode
}

/**
 * Typing indicator: the avatar and a dot, shown while the AI has not started replying.
 *
 * @whenToUse Between the user sending a message and the first part of the AI's reply arriving.
 *
 * @deprecated Use MessageBubble, Reasoning and PromptInput to build the conversation, as the ai-chat pattern describes.
 */
const Typing: FC<TypingProps> = ({ avatar }) => {
  return (
    <div className="mt-cn-sm flex items-center gap-x-cn-sm">
      {avatar || <Illustration size={16} name="chat-avatar" themeDependent />}
      <span className="size-2.5 rounded-cn-full bg-cn-3" aria-hidden />
    </div>
  )
}

interface SeparatorProps {
  /** Centred, dimmed text that marks a point in the conversation, such as a date or "New chat". */
  title: string
}

/**
 * Centred, dimmed label between messages.
 *
 * @whenToUse Mark a boundary in the conversation, such as a new day.
 *
 * @deprecated Use MessageBubble, Reasoning and PromptInput to build the conversation, as the ai-chat pattern describes.
 */
const Separator: FC<SeparatorProps> = ({ title }) => {
  return (
    <Text align="center" className="opacity-50">
      {title}
    </Text>
  )
}

const emptyStateButtons = [
  {
    text: 'Pipeline design'
  },
  {
    text: 'Security reports'
  },
  {
    text: 'Error detection'
  },
  {
    text: 'Testing'
  }
]

/**
 * Fixed empty state: a greeting ("Hello Steven, how can I help?") and four suggestion buttons
 * (Pipeline design, Security reports, Error detection, Testing). It takes no props, so the greeting,
 * name and suggestions cannot be changed, and the buttons do nothing when pressed.
 *
 * @whenToUse A static placeholder for a chat column before any message.
 * @whenToNotUse A welcome screen with the user's name or real quick actions. The ai-chat pattern's
 * welcome screen comes from the host app, with quick actions registered through `useQuickAction`
 * in `@harnessio/ai-chat-core`.
 *
 * @deprecated Use MessageBubble, Reasoning and PromptInput to build the conversation, as the ai-chat pattern describes.
 */
const EmptyState: FC = () => {
  return (
    <div className="mt-auto flex flex-col gap-cn-lg">
      <div>
        <Text variant="heading-subsection" color="foreground-2">
          Hello Steven,
        </Text>
        <Text variant="heading-subsection" className="mt-cn-3xs">
          {' '}
          how can I help?
        </Text>
      </div>
      <div>
        <Text as="span">Here are some suggestions to enhance your CI/CD pipeline:</Text>
        <ul className="mt-cn-sm flex flex-col gap-y-cn-2xs">
          {emptyStateButtons.map(({ text }, index) => (
            <li key={index}>
              <Button className="w-full justify-start" variant="secondary">
                {text}
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

interface InputFieldProps {
  /** Current text of the input. */
  value?: string
  /** Ref to the underlying input element, for example to focus it. */
  inputRef?: RefObject<HTMLInputElement>
  /** Called when the text changes. */
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void
  /** Called on every key press, before Enter is handled. */
  onKeyDown?: (e: KeyboardEvent<HTMLInputElement>) => void
  /** Called when the user presses Enter (not while composing with an IME) or the send button. */
  onSend?: () => void
  /** Hint text shown when the input is empty. Defaults to "Type a message...". */
  placeholder?: string
  /** Disables the send button only. The text field stays editable and Enter still calls `onSend`. */
  disabled?: boolean
  /** Icon inside the send button. Defaults to an up arrow. */
  sendIcon?: ReactNode
}

/**
 * Single-line chat input with a round send button. Enter sends.
 *
 * @whenToUse The input in Chat.Footer of a simple Chat.Root column.
 * @whenToNotUse A multi-line composer with context tags, tools or a stop button. Use PromptInput instead.
 *
 * @deprecated Use MessageBubble, Reasoning and PromptInput to build the conversation, as the ai-chat pattern describes.
 */

const InputField: FC<InputFieldProps> = ({
  value = '',
  inputRef,
  onChange = () => {},
  onKeyDown = () => {},
  onSend = () => {},
  placeholder = 'Type a message...',
  disabled = false,
  sendIcon = <IconV2 name="arrow-up" size="2xs" />
}) => {
  return (
    <div className="relative">
      <Input
        ref={inputRef}
        // TODO: Review and remove arbitrary values
        className="h-11 flex-1 rounded-cn-4 pl-cn-sm pr-[60px] focus:ring-0 focus-visible:h-16 focus-visible:rounded-cn-4 focus-visible:pb-cn-2xl"
        wrapperClassName="flex-row"
        value={value}
        onChange={onChange}
        onKeyDown={event => {
          onKeyDown(event)
          if (event.nativeEvent.isComposing || event.keyCode === 229) {
            return
          }
          if (event.code === 'Enter') {
            onSend()
          }
        }}
        placeholder={placeholder}
        aria-label="Chat input"
      />
      <Button
        className="absolute bottom-cn-xs right-cn-xs z-10 size-7"
        rounded
        onClick={onSend}
        disabled={disabled}
        aria-label="Send message"
      >
        {sendIcon}
      </Button>
    </div>
  )
}

export const Chat = {
  Root,
  Body,
  Header,
  Footer,
  Message,
  Typing,
  CodeBlock,
  Separator,
  EmptyState,
  Input: InputField
}
