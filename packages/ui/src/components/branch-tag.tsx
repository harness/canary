import { CopyTag } from './copy-tag'
import { Link } from './link'
import { Tag, type TagColorTheme, type TagProps } from './tag'

interface BranchTagProps {
  /** The branch to show. It is also what the copy button copies and where the link goes. */
  branchName: string
  /** The space the repo is in. Add it when the repo is inside a space. */
  spaceId?: string
  /** The repo the link opens. Always pass it, or the link breaks. */
  repoId?: string
  /** Removes the branch icon before the name. */
  hideBranchIcon?: boolean
  /** Removes the copy button. The tag still links. */
  hideCopyButton?: boolean
  /** Same values as Tag's theme. The default is gray. */
  theme?: TagColorTheme
  /** Same values as Tag's variant. The default is secondary, unlike Tag. */
  variant?: TagProps['variant']
  /** Same values as Tag's size. The default is md. */
  size?: TagProps['size']
  /** Set when the branch lives in a fork. The tag then shows the fork's repo and branch with a fork icon, and branchName, repoId and spaceId are ignored. */
  forkData?: {
    branchName: string
    path: string
    repoId: string
  }
  /** Builds the link for a fork tag from the fork's path. Without it a fork tag does not link. */
  toUpstreamRepo?: (path: string, subPath?: string) => string
}

interface ForkTagProps {
  /** The fork's repo. Shown before the branch, as repo:branch. */
  repoIdentifier: string
  /** The fork's repo path. It is passed to toUpstreamRepo to build the link. */
  repoPath: string
  /** The branch in the fork. It is also what the copy button copies. */
  branchName: string
  /** Builds the link from the fork's path. Without it the tag does not link. */
  toUpstreamRepo?: (path: string, subPath?: string) => string
  /** Same values as Tag's theme. The default is gray. */
  theme?: TagColorTheme
  /** Same values as Tag's variant. The default is secondary, unlike Tag. */
  variant?: TagProps['variant']
  /** Same values as Tag's size. The default is md. */
  size?: TagProps['size']
  /** Removes the copy button. The tag still links. */
  hideCopyButton?: boolean
}

export const ForkTag: React.FC<ForkTagProps> = ({
  repoIdentifier,
  repoPath,
  branchName,
  toUpstreamRepo,
  theme = 'gray',
  variant = 'secondary',
  size = 'md',
  hideCopyButton = false
}) => {
  const displayValue = `${repoIdentifier}:${branchName}`
  const TagComponent = hideCopyButton ? Tag : CopyTag
  if (!toUpstreamRepo) {
    return <TagComponent variant={variant} theme={theme} size={size} icon="git-fork" value={displayValue} />
  }

  return (
    <Link
      noHoverUnderline
      external
      className="min-w-0 max-w-[var(--cn-tag-max-width)]"
      href={toUpstreamRepo(repoPath, `files/${branchName}`)}
      onClick={e => e.stopPropagation()}
    >
      <TagComponent variant={variant} theme={theme} size={size} icon="git-fork" value={displayValue} />
    </Link>
  )
}

const BranchTag: React.FC<BranchTagProps> = ({
  branchName,
  forkData,
  spaceId,
  repoId,
  hideBranchIcon,
  hideCopyButton,
  theme = 'gray',
  variant = 'secondary',
  size = 'md',
  toUpstreamRepo
}) => {
  const TagComponent = hideCopyButton ? Tag : CopyTag

  // Render ForkTag when forkData indicates this is a fork
  if (forkData) {
    return (
      <ForkTag
        repoIdentifier={forkData.repoId}
        repoPath={forkData.path}
        branchName={forkData.branchName}
        toUpstreamRepo={toUpstreamRepo}
        theme={theme}
        variant={variant}
        size={size}
        hideCopyButton={hideCopyButton}
      />
    )
  }

  return (
    <Link
      noHoverUnderline
      className="min-w-0 max-w-[var(--cn-tag-max-width)]"
      to={`${spaceId ? `/${spaceId}` : ''}/repos/${repoId}/files/${branchName}`}
    >
      <TagComponent
        variant={variant}
        theme={theme}
        size={size}
        icon={hideBranchIcon ? undefined : 'git-branch'}
        value={branchName || ''}
      />
    </Link>
  )
}

BranchTag.displayName = 'BranchTag'
export { BranchTag }
