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
  message?: string
  title: string
}

const commitSuggestionsSchema = z.object({
  message: z.string().optional(),
  title: z.string()
})

export type CommitSuggestionsFormFields = z.infer<typeof commitSuggestionsSchema>

export interface CommitSuggestionsDialogProps {
  isOpen: boolean
  commitTitlePlaceHolder?: string
  // TODO: We need to decide how to display errors from the API.
  error?: UsererrorError
  onClose: () => void
  onFormSubmit: (formValues: CommitSuggestionsFormType) => Promise<void>
  isSubmitting: boolean
}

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
