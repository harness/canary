import * as React from 'react'

import { type DialogProps } from '@radix-ui/react-dialog'
import { cn } from '@utils/cn'
import { Command as CommandPrimitive } from 'cmdk'

import { Dialog } from './dialog'
import { IconV2 } from './icon-v2/icon-v2'
import { ScrollArea, ScrollAreaProps } from './scroll-area'

/** Adds a documented `className` to props inherited from cmdk. */
type NoClassNameProp = {
  /** Do not use. Use the component's own props; if they can't do it, report the gap to the design system team. */
  className?: string
}

/**
 * Container for a searchable command list. It filters its items as the user types in Command.Input,
 * and arrow keys and Enter move through and pick items. Built on cmdk.
 *
 * Useful props from cmdk: `value` and `onValueChange` for the highlighted item, `shouldFilter={false}`
 * to turn off built-in filtering when you filter the results yourself, `filter` for a custom match
 * score, `loop` to wrap keyboard focus, and `label` for the accessible name.
 *
 * @whenToUse A search-as-you-type list of actions or options, inside a popover or Command.Dialog.
 * @whenToNotUse A plain list of options without search (use Select or DropdownMenu), or a full-page search (use SearchInput).
 */
const CommandRoot = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive> & NoClassNameProp
>(({ className, ...props }, ref) => (
  <CommandPrimitive
    ref={ref}
    className={cn('bg-cn-2 text-cn-1 flex h-full w-full flex-col overflow-hidden rounded', className)}
    {...props}
  />
))
CommandRoot.displayName = CommandPrimitive.displayName

/**
 * Command.Root inside a Dialog, for a command palette opened over the page. Takes the Dialog props
 * `open` and `onOpenChange`; its children are the Command parts.
 *
 * @whenToUse A global command palette or quick-switcher opened with a keyboard shortcut.
 * @whenToNotUse A search list inside a popover or panel (use Command.Root).
 */
const CommandDialog = ({ children, ...props }: DialogProps) => {
  return (
    <Dialog.Root {...props}>
      <Dialog.Content className="overflow-hidden p-0">
        <CommandRoot className="[&_[cmdk-group-heading]]:px-cn-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-cn-3 [&_[cmdk-group]:not([hidden])_~[cmdk-group]]:pt-0 [&_[cmdk-group]]:px-cn-xs [&_[cmdk-input-wrapper]_svg]:size-5 [&_[cmdk-input]]:h-12 [&_[cmdk-item]]:px-cn-xs [&_[cmdk-item]]:py-cn-sm [&_[cmdk-item]_svg]:size-5">
          {children}
        </CommandRoot>
      </Dialog.Content>
    </Dialog.Root>
  )
}

/**
 * Search field with a search icon at the top of a Command.Root. Typing filters the Command.Items.
 * Use `placeholder` for the hint text, and `value` with `onValueChange` to control the search text.
 *
 * @whenToUse The search field of a Command.Root.
 * @whenToNotUse A search field outside a command list (use SearchInput).
 */
const CommandInput = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.Input>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.Input> & NoClassNameProp
>(({ className, ...props }, ref) => (
  // eslint-disable-next-line react/no-unknown-property
  <div className="flex items-center border-b px-cn-sm" cmdk-input-wrapper="">
    <IconV2 name="search" className="mr-cn-xs shrink-0 opacity-50" />
    <CommandPrimitive.Input
      ref={ref}
      className={cn(
        'placeholder:text-cn-3 flex h-10 w-full rounded-cn-3 bg-transparent py-cn-sm text-cn-size-2 outline-none disabled:cursor-not-allowed focus-visible:outline-none disabled:opacity-50',
        className
      )}
      {...props}
    />
  </div>
))

CommandInput.displayName = CommandPrimitive.Input.displayName

/**
 * Scrolling list that holds the Command.Items, groups and states of a Command.Root. It scrolls once it
 * is taller than 300px.
 *
 * @whenToUse Wrap the items, groups, Command.Empty and Command.Loading of a Command.Root.
 * @whenToNotUse A list outside a Command.Root.
 */
const CommandList = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.List> &
    NoClassNameProp & {
      /** Props for the scroll area around the items. The list scrolls once it is taller than 300px. */
      scrollAreaProps?: Omit<ScrollAreaProps, 'children'>
    }
>(({ className, children, scrollAreaProps, ...props }, ref) => (
  <CommandPrimitive.List ref={ref} className={cn('flex flex-col', className)} {...props}>
    <ScrollArea {...scrollAreaProps} className={cn('max-h-[300px]', scrollAreaProps?.className)}>
      {children}
    </ScrollArea>
  </CommandPrimitive.List>
))

CommandList.displayName = CommandPrimitive.List.displayName

/**
 * Message shown when no Command.Item matches the search. Put the text in its children.
 *
 * @whenToUse Tell the user nothing matched, inside Command.List.
 * @whenToNotUse A list that is still loading (use Command.Loading).
 */
const CommandEmpty = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.Empty>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.Empty>
>((props, ref) => (
  <CommandPrimitive.Empty ref={ref} className="px-cn-xs py-cn-md text-center text-cn-size-2 text-cn-3" {...props} />
))

CommandEmpty.displayName = CommandPrimitive.Empty.displayName

/**
 * Titled set of Command.Items. Set `heading` for the group title. The group hides itself when none of
 * its items match the search.
 *
 * @whenToUse Group related items under a heading inside Command.List.
 * @whenToNotUse Items that need no heading (put them directly in Command.List).
 */
const CommandGroup = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.Group>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.Group> & NoClassNameProp
>(({ className, ...props }, ref) => (
  <CommandPrimitive.Group
    ref={ref}
    className={cn(
      'text-cn-1 [&_[cmdk-group-heading]]:text-cn-3 overflow-hidden p-cn-3xs [&_[cmdk-group-heading]]:px-cn-xs [&_[cmdk-group-heading]]:py-cn-2xs [&_[cmdk-group-heading]]:text-cn-size-2 [&_[cmdk-group-heading]]:font-medium',
      className
    )}
    {...props}
  />
))

CommandGroup.displayName = CommandPrimitive.Group.displayName

/**
 * Thin line between groups of items. It hides while the user is searching.
 *
 * @whenToUse Divide two Command.Groups inside Command.List.
 */
const CommandSeparator = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.Separator> & NoClassNameProp
>(({ className, ...props }, ref) => (
  <CommandPrimitive.Separator
    ref={ref}
    className={cn('bg-cn-separator-subtle -mx-cn-3xs h-px', className)}
    {...props}
  />
))
CommandSeparator.displayName = CommandPrimitive.Separator.displayName

/**
 * One selectable row. Set `onSelect` for what happens on pick (click or Enter), `value` for the text
 * matched against the search, `keywords` for extra search terms, and `disabled` to make it unselectable.
 *
 * @whenToUse An action or option in a Command.List.
 * @whenToNotUse A choice in a plain dropdown (use DropdownMenu or Select).
 */
const CommandItem = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.Item> & NoClassNameProp
>(({ className, ...props }, ref) => (
  <CommandPrimitive.Item
    ref={ref}
    className={cn(
      'data-[selected=true]:bg-cn-hover data-[selected=true]:text-cn-1 relative flex cursor-default select-none items-center rounded px-cn-xs py-cn-2xs text-cn-size-2 outline-none data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50',
      className
    )}
    {...props}
  />
))

CommandItem.displayName = CommandPrimitive.Item.displayName

/**
 * Right-aligned, dimmed text for the keyboard shortcut of a Command.Item, such as "⌘K".
 * It is a hint only and does not bind the key.
 *
 * @whenToUse Show the shortcut for an action at the end of a Command.Item.
 */
const CommandShortcut = ({ className, ...props }: React.HTMLAttributes<HTMLSpanElement> & NoClassNameProp) => {
  return <span className={cn('text-cn-3 ml-auto text-cn-size-2 tracking-cn-wide', className)} {...props} />
}
CommandShortcut.displayName = 'CommandShortcut'

/**
 * Row shown while options load. `progress` (0 to 100) sets the estimated progress; put the text in children.
 *
 * @whenToUse Options in a Command.List are still being fetched.
 * @whenToNotUse No options matched (use Command.Empty).
 */
const CommandLoading = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.Loading>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.Loading> &
    NoClassNameProp & {
      /** Estimated progress of loading asynchronous options, from 0 to 100. */
      progress?: number
    }
>(({ className, ...props }, ref) => (
  <CommandPrimitive.Loading
    ref={ref}
    className={cn('relative select-none rounded px-cn-xs py-cn-2xs text-cn-size-2 outline-none', className)}
    {...props}
  />
))

CommandLoading.displayName = CommandPrimitive.Loading.displayName

/**
 * A searchable command list: Command.Root with Command.Input, Command.List, Command.Group and
 * Command.Item. Use Command.Dialog for a command palette.
 */
const Command = {
  Root: CommandRoot,
  Dialog: CommandDialog,
  Input: CommandInput,
  List: CommandList,
  Empty: CommandEmpty,
  Group: CommandGroup,
  Item: CommandItem,
  Shortcut: CommandShortcut,
  Separator: CommandSeparator,
  Loading: CommandLoading
}

export { Command }
