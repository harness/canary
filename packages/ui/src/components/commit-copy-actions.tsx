import { useRouterContext } from '@/context'
import { getTrimmedSha } from '@/utils'

import { ButtonProps } from './button'
import { ButtonGroup, ButtonGroupButtonProps } from './button-group'
import { useCopyButton } from './copy-button/use-copy-button'
import { Text } from './text'

interface CommitCopyActionsProps {
  /** Full commit SHA. The button shows a shortened SHA, and the copy button copies the full one. */
  sha: string
  /** Returns the link to the commit details page. Pressing the SHA navigates there. Takes precedence over `toPullRequestChange`. */
  toCommitDetails?: ({ sha }: { sha: string }) => string
  /** Pull request id passed to `toPullRequestChange`. Not used when `toCommitDetails` is set. */
  pullRequestId?: number
  /** Returns the link to the commit within a pull request. Used only when `toCommitDetails` is not set. */
  toPullRequestChange?: ({ pullRequestId, commitSHA }: { pullRequestId: number; commitSHA: string }) => string
  /** Size of the buttons. Defaults to 'xs'. */
  size?: ButtonProps['size']
}

/**
 * A short commit SHA that links to the commit, with a copy button beside it that copies the full SHA.
 * Set `toCommitDetails` or `toPullRequestChange`; with neither, pressing the SHA navigates to an empty path.
 *
 * @whenToUse Show a commit SHA in a list row or header where the user can open or copy the commit.
 * @whenToNotUse Text that is only a label, or a SHA that should not be a link (show it as Text with CopyButton).
 */
export const CommitCopyActions = ({
  sha,
  toCommitDetails,
  pullRequestId,
  toPullRequestChange,
  size = 'xs'
}: CommitCopyActionsProps) => {
  const { copyButtonProps, CopyIcon } = useCopyButton({ copyData: sha, iconSize: '2xs', color: 'inherit' })

  const { navigate } = useRouterContext()

  const handleNavigation = (ev: React.MouseEvent<HTMLButtonElement>) => {
    const finalNavigationString =
      toCommitDetails?.({ sha: sha || '' }) ||
      toPullRequestChange?.({ pullRequestId: pullRequestId || 0, commitSHA: sha || '' }) ||
      ''
    ev.stopPropagation()
    navigate(finalNavigationString)
  }

  return (
    <ButtonGroup
      size={size}
      buttonsProps={[
        {
          children: (
            <Text className="font-body-code" color="inherit">
              {getTrimmedSha(sha)}
            </Text>
          ),

          onClick: handleNavigation,
          className: 'font-body-code'
        },
        {
          ...(copyButtonProps as ButtonGroupButtonProps),
          children: CopyIcon
        }
      ]}
    />
  )
}
