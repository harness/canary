import { Children, createContext, forwardRef, isValidElement, ReactNode, useContext } from 'react'

import { Button } from './button'
import { ButtonLayout } from './button-layout'
import { Dialog } from './dialog'
import { IconV2NamesType } from './icon-v2/icon-v2'
import { LogoV2NamesType } from './logo-v2'

/** The tone of the dialog. Pick by what confirming does, not decoration. */
export type AlertDialogTheme =
  /** @whenToUse The default. A routine confirmation. */
  | 'default'
  /**
   * @whenToUse The action has side effects worth a second look, but can be undone.
   * @whenToNotUse Actions that destroy data. Use danger.
   */
  | 'warning'
  /**
   * @whenToUse Destroys data or cannot be undone, such as Delete. Confirm turns red.
   * @whenToNotUse Reversible actions. Overusing red teaches people to ignore it.
   */
  | 'danger'
export type AlertDialogIcon = IconV2NamesType
export type AlertDialogLogo = LogoV2NamesType

export interface AlertDialogProps {
  /** Whether the dialog is open. Pair it with onOpenChange for a controlled dialog, or omit both and open it with Trigger. */
  open?: boolean
  /** Fires when the dialog opens or closes. */
  onOpenChange?: (open: boolean) => void
  /** Runs when Cancel is clicked. The dialog closes either way. */
  onCancel?: () => void
  /** Runs when Confirm is clicked. It does not close the dialog, so close it yourself when the action finishes. */
  onConfirm: () => void
  theme?: AlertDialogTheme
  /** Set while the confirmed action is running. Disables Cancel and puts Confirm in a loading state, so it cannot be submitted twice. */
  loading?: boolean
  children: React.ReactNode
}

interface AlertDialogContextProps {
  onCancel?: () => void
  onConfirm: () => void
  theme: AlertDialogTheme
  loading: boolean
}

const AlertDialogContext = createContext<AlertDialogContextProps | null>(null)

const Root = ({
  open,
  onOpenChange,
  onCancel,
  onConfirm,
  theme = 'default',
  loading = false,
  children
}: AlertDialogProps) => {
  return (
    <AlertDialogContext.Provider value={{ onCancel, onConfirm, theme, loading }}>
      <Dialog.Root open={open} onOpenChange={onOpenChange}>
        {children}
      </Dialog.Root>
    </AlertDialogContext.Provider>
  )
}

const Trigger = Dialog.Trigger

interface ContentProps {
  /** The dialog heading. Say what will happen, such as "Delete this pipeline?". */
  title: string
  /** The body text explaining the consequence. Cancel and Confirm placed here move into the footer. */
  children?: ReactNode
}

const Content = forwardRef<HTMLDivElement, ContentProps>(({ title, children }, ref) => {
  const context = useContext(AlertDialogContext)
  if (!context) throw new Error('AlertDialog.Content must be used within AlertDialog.Root')

  let cancelEl: ReactNode = null
  let confirmEl: ReactNode = null
  const otherChildren: ReactNode[] = []

  Children.forEach(children, child => {
    if (!isValidElement(child)) {
      otherChildren.push(child)
      return
    }

    if ((child.type as any).displayName === 'AlertDialog.Cancel') {
      cancelEl = child
    } else if ((child.type as any).displayName === 'AlertDialog.Confirm') {
      confirmEl = child
    } else {
      otherChildren.push(child)
    }
  })

  return (
    <Dialog.Content ref={ref}>
      <Dialog.Header
        icon={
          context.theme === 'danger' ? 'xmark-circle' : context.theme === 'warning' ? 'warning-triangle' : undefined
        }
        theme={context.theme}
      >
        <Dialog.Title>{title}</Dialog.Title>
      </Dialog.Header>

      <Dialog.Body>{otherChildren}</Dialog.Body>

      <Dialog.Footer>
        <ButtonLayout>
          {cancelEl ?? <Cancel />}
          {confirmEl ?? <Confirm />}
        </ButtonLayout>
      </Dialog.Footer>
    </Dialog.Content>
  )
})
Content.displayName = 'AlertDialog.Content'

interface CancelProps {
  /** The button label. Use a verb for the action, not OK or Yes. */
  children?: ReactNode
}

const Cancel = forwardRef<HTMLButtonElement, CancelProps>(({ children = 'Cancel', ...props }, ref) => {
  const context = useContext(AlertDialogContext)
  if (!context) throw new Error('AlertDialog.Cancel must be used within AlertDialog.Root')

  return (
    <Dialog.Close asChild>
      <Button variant="secondary" disabled={context.loading} onClick={context.onCancel} ref={ref} {...props}>
        {children}
      </Button>
    </Dialog.Close>
  )
})
Cancel.displayName = 'AlertDialog.Cancel'

interface ConfirmProps {
  /** The button label. Use a verb for the action, not OK or Yes. */
  children?: ReactNode
  /** Disables Confirm. */
  disabled?: boolean
}

const Confirm = forwardRef<HTMLButtonElement, ConfirmProps>(({ children = 'Confirm', ...props }, ref) => {
  const context = useContext(AlertDialogContext)
  if (!context) throw new Error('AlertDialog.Confirm must be used within AlertDialog.Root')

  return (
    <Button
      ref={ref}
      theme={context.theme === 'danger' ? 'danger' : undefined}
      loading={context.loading}
      onClick={context.onConfirm}
      {...props}
    >
      {context.loading ? 'Loading...' : children}
    </Button>
  )
})
Confirm.displayName = 'AlertDialog.Confirm'

export const AlertDialog = {
  Root,
  Trigger,
  Content,
  Cancel,
  Confirm
}
