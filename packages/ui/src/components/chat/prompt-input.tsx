import { ChangeEvent, ComponentProps, createContext, HTMLAttributes, KeyboardEventHandler, useContext } from 'react'

import { Button } from '@components/button'
import { Textarea } from '@components/form-primitives'
import { IconV2, IconV2NamesType } from '@components/icon-v2'
import { Tag } from '@components/tag'
import { Toggle, type ToggleProps } from '@components/toggle'
import { cn } from '@utils/cn'

/**
 * `default`: stacked layout (textarea on top, toolbar row below).
 * `compact`: one row of [tools] [textarea] [actions]; tags stay on their own row above.
 */
export type PromptInputVariant = 'default' | 'compact'

// Lets parts such as Submit pick the size that matches the variant without a prop on every consumer.
const PromptInputVariantContext = createContext<PromptInputVariant>('default')

export type PromptInputRootProps = HTMLAttributes<HTMLFormElement> & {
  variant?: PromptInputVariant
}
export const PromptInputRoot = ({ className, variant = 'default', ...props }: PromptInputRootProps) => (
  <PromptInputVariantContext.Provider value={variant}>
    <form
      className={cn(
        'cn-prompt-input w-full overflow-hidden',
        { 'cn-prompt-input-compact': variant === 'compact' },
        className
      )}
      {...props}
    />
  </PromptInputVariantContext.Provider>
)

export interface PromptInputTag {
  id: string
  displayName: string
  icon?: IconV2NamesType
}

export type PromptInputTagsProps = HTMLAttributes<HTMLDivElement> & {
  tags: PromptInputTag[]
  onRemove?: (id: string) => void
}

export const PromptInputTags = ({ tags, onRemove, className, ...props }: PromptInputTagsProps) => {
  if (!tags.length) return null

  return (
    <div className={cn('cn-prompt-input-tags flex shrink-0 flex-wrap gap-cn-xs', className)} {...props}>
      {tags.map(tag => (
        <Tag
          key={tag.id}
          value={tag.displayName}
          icon={tag.icon}
          variant="secondary"
          actionIcon="xmark"
          onActionClick={() => onRemove?.(tag.id)}
        />
      ))}
    </div>
  )
}

export type PromptInputTextareaProps = ComponentProps<typeof Textarea>

export const PromptInputTextarea = ({
  onChange,
  className,
  placeholder = 'What would you like to know?',
  ...props
}: PromptInputTextareaProps) => {
  const handleKeyDown: KeyboardEventHandler<HTMLTextAreaElement> = e => {
    // IME confirmation Enter (CJK) must not submit. keyCode 229 covers Safari.
    if (e.nativeEvent.isComposing || e.keyCode === 229) {
      return
    }
    if (e.key === 'Enter') {
      if (e.shiftKey) {
        // Allow newline
        return
      }
      // Submit on Enter (without Shift)
      e.preventDefault()
      const form = e.currentTarget.form
      if (form) {
        form.requestSubmit()
      }
    }
  }
  return (
    <Textarea
      name="message"
      autoResize={true}
      wrapperClassName="min-h-0 flex-1 overflow-hidden"
      className={className}
      onChange={(e: ChangeEvent<HTMLTextAreaElement>) => {
        onChange?.(e)
      }}
      onKeyDown={handleKeyDown}
      placeholder={placeholder}
      {...props}
    />
  )
}

export type PromptInputToolbarProps = HTMLAttributes<HTMLDivElement>

export const PromptInputToolbar = ({ className, ...props }: PromptInputToolbarProps) => (
  <div className={cn('cn-prompt-input-toolbar flex shrink-0 items-center justify-between', className)} {...props} />
)

export type PromptInputToolsProps = HTMLAttributes<HTMLDivElement>
export const PromptInputTools = ({ className, ...props }: PromptInputToolsProps) => (
  <div className={cn('cn-prompt-input-tools flex items-center gap-cn-xs', className)} {...props} />
)

export type PromptInputSubmitProps = ComponentProps<typeof Button> & {
  status?: 'streaming'
}

export const PromptInputSubmit = ({ status, children, ...props }: PromptInputSubmitProps) => {
  const variant = useContext(PromptInputVariantContext)
  let Icon = <IconV2 name="arrow-up" />

  if (status === 'streaming') {
    Icon = <IconV2 name="stop-solid" />
  }
  return (
    <Button rounded iconOnly type="submit" size={variant === 'compact' ? 'md' : 'xs'} {...props}>
      {children ?? Icon}
    </Button>
  )
}

export type PromptInputButtonProps = ToggleProps
export const PromptInputButton = ({ variant = 'outline', size = 'xs', ...props }: PromptInputButtonProps) => {
  return <Toggle {...props} variant={variant} size={size} iconOnly />
}

export type PromptInputSpeechProps = ComponentProps<typeof Button> & {
  listening?: boolean
}

export const PromptInputSpeech = ({
  listening = false,
  className,
  tooltipProps,
  disabled,
  children,
  ...props
}: PromptInputSpeechProps) => {
  const label = listening ? 'Stop voice input' : 'Start voice input'

  return (
    <span className={cn('cn-prompt-input-speech', className)} data-listening={listening ? 'true' : undefined}>
      {listening && (
        <>
          <span className="cn-prompt-input-speech-ring" aria-hidden />
          <span className="cn-prompt-input-speech-ring cn-prompt-input-speech-ring-delayed" aria-hidden />
        </>
      )}
      <Button
        type="button"
        variant="ghost"
        size="xs"
        rounded
        iconOnly
        disabled={disabled}
        aria-label={label}
        aria-pressed={listening}
        tooltipProps={tooltipProps ?? { content: listening ? 'Stop listening' : 'Voice input' }}
        {...props}
      >
        {children ?? <IconV2 name="microphone" />}
      </Button>
    </span>
  )
}

export const PromptInput = {
  Root: PromptInputRoot,
  Tags: PromptInputTags,
  Textarea: PromptInputTextarea,
  Toolbar: PromptInputToolbar,
  Tools: PromptInputTools,
  Submit: PromptInputSubmit,
  Button: PromptInputButton,
  Speech: PromptInputSpeech
}
