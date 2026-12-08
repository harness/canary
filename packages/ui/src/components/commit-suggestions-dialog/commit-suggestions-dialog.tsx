import { FC, useEffect } from 'react'
import { useForm } from 'react-hook-form'

import { UsererrorError } from '@/types'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod/v3'

import { Alert } from '../alert'
import { Button } from '../button'
import { ButtonLayout } from '../button-layout'
import { Dialog } from '../dialog'
import { FormInput } from '../form-input'
import { FormWrapper } from '../form-primitives/form-wrapper'

export interface CommitSuggestionsFormType {
  /** Optional extended description of the commit. */
  message?: string
  /** Commit title. */
  title: string
}

const commitSuggestionsSchema = z.object({
  message: z.string().optional(),
  title: z.string()
})

export type CommitSuggestionsFormFields = z.infer<typeof commitSuggestionsSchema>

export interface CommitSuggestionsDialogProps {
  /** Whether the dialog is open. The form resets each time this changes. */
  isOpen: boolean
  /** Text the commit title starts with, and the hint shown when the title is empty. Defaults to no text and the hint "Add a commit message". */
  commitTitlePlaceHolder?: string
  // TODO: We need to decide how to display errors from the API.
  /** Error to show as a danger alert in the dialog. Shows its message, or a generic message when it has none. */
  error?: UsererrorError
  /** Called when the user cancels, or closes the dialog (Escape or clicking outside). */
  onClose: () => void
  /** Called with the commit title and optional description when the user presses "Commit changes". */
  onFormSubmit: (formValues: CommitSuggestionsFormType) => Promise<void>
  /** Disables Cancel and the submit button and shows "Committing..." while the commit is running. */
  isSubmitting: boolean
}

/**
 * Dialog that asks for a commit title and an optional description before committing suggested
 * changes. It has no target branch field, so show the branch elsewhere in the page.
 *
 * @whenToUse Commit accepted suggestions on a pull request.
 * @whenToNotUse A dialog that needs other fields (build it with Dialog).
 */
export const CommitSuggestionsDialog: FC<CommitSuggestionsDialogProps> = ({
  isOpen,
  onClose,
  commitTitlePlaceHolder,
  error,
  onFormSubmit,
  isSubmitting
}) => {
  const formMethods = useForm<CommitSuggestionsFormFields>({
    resolver: zodResolver(commitSuggestionsSchema),
    mode: 'onChange',
    defaultValues: {
      message: '',
      title: commitTitlePlaceHolder
    }
  })

  const { register, handleSubmit, reset } = formMethods
  // Reset form when dialog opens or closes
  useEffect(() => {
    reset({
      message: '',
      title: commitTitlePlaceHolder
    })
  }, [isOpen, reset, commitTitlePlaceHolder])

  return (
    <Dialog.Root open={isOpen} onOpenChange={onClose}>
      <Dialog.Content>
        <Dialog.Header>
          <Dialog.Title>Commit Changes</Dialog.Title>
        </Dialog.Header>

        <Dialog.Body>
          <FormWrapper {...formMethods} onSubmit={handleSubmit(onFormSubmit)} id="commit-suggestions-form">
            <FormInput.Text
              id="title"
              label="Commit Message"
              {...register('title')}
              placeholder={commitTitlePlaceHolder ?? 'Add a commit message'}
            />

            <FormInput.Textarea
              id="message"
              {...register('message')}
              placeholder="Add an optional extended description"
              label="Extended description"
              className="h-44"
            />

            {error && (
              <Alert.Root theme="danger" className="mt-cn-md">
                <Alert.Title>
                  {error.message || 'An error occurred while applying suggestions. Please try again.'}
                </Alert.Title>
              </Alert.Root>
            )}
          </FormWrapper>
        </Dialog.Body>

        <Dialog.Footer>
          <ButtonLayout>
            <Dialog.Close onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Dialog.Close>
            <Button type="submit" form="commit-suggestions-form" disabled={isSubmitting}>
              {isSubmitting ? 'Committing...' : 'Commit changes'}
            </Button>
          </ButtonLayout>
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog.Root>
  )
}
