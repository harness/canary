import { ChangeEvent, FC, HTMLAttributes, KeyboardEvent, PropsWithChildren, ReactNode, RefObject } from 'react'

import { cn } from '@utils/cn'

import { Button } from '../button'
import { IconV2 } from '../icon-v2/icon-v2'
import { Illustration } from '../illustration/illustration'
import { Input } from '../input'
import { Text } from '../text'

const Root: FC<PropsWithChildren<HTMLAttributes<HTMLElement>>> = ({ children }) => {
  return <div className="flex size-full max-w-[460px] flex-col bg-cn-1">{children}</div>
}

const Header: FC<{ onClose: () => void }> = ({ onClose }) => {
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

const Body: FC<PropsWithChildren<HTMLAttributes<HTMLElement>>> = ({ children }) => {
  return (
    // TODO: replace gap-y-[28px] with proper values from the design system once available
    <div className="scrollbar-hidden flex flex-1 flex-col gap-y-[28px] overflow-y-auto overflow-x-hidden px-cn-xl py-cn-xs">
      {children}
    </div>
  )
}

const Footer: FC<PropsWithChildren<HTMLAttributes<HTMLElement>>> = ({ children }) => {
  return <div className="sticky bottom-0 z-10 bg-cn-1 px-cn-xl py-cn-sm">{children}</div>
}

interface MessageProps extends PropsWithChildren<HTMLAttributes<HTMLElement>> {
  self?: boolean
  avatar?: ReactNode
  actions?: ReactNode
}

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

const CodeBlock: FC<PropsWithChildren<{ className?: string }>> = ({ children, className }) => {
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
  avatar?: ReactNode
}

const Typing: FC<TypingProps> = ({ avatar }) => {
  return (
    <div className="mt-cn-sm flex items-center gap-x-cn-sm">
      {avatar || <Illustration size={16} name="chat-avatar" themeDependent />}
      <span className="size-2.5 rounded-cn-full bg-cn-3" aria-hidden />
    </div>
  )
}

interface SeparatorProps {
  title: string
}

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
  value?: string
  inputRef?: RefObject<HTMLInputElement>
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void
  onKeyDown?: (e: KeyboardEvent<HTMLInputElement>) => void
  onSend?: () => void
  placeholder?: string
  disabled?: boolean
  sendIcon?: ReactNode
}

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
