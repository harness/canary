import { cloneElement, useCallback } from 'react'

import {
  BranchSelectorListItem,
  CommitDivergenceType,
  RepoFile,
  RepoRepositoryOutput,
  SandboxLayout,
  TypesBranchTable,
  TypesCommitSignature,
  TypesRepositoryCore
} from '@views'
import { BranchInfoBar, BranchSelectorTab, Summary } from '@views/repo/components'
import { isEmpty } from 'lodash-es'

import {
  Button,
  ButtonLayout,
  FileItem,
  IconV2,
  Link,
  ListActions,
  NoData,
  SearchFiles,
  Separator,
  Skeleton,
  Spacer,
  StackedList,
  Text
} from '@harnessio/ui/components'
import { MarkdownViewer } from '@harnessio/ui/components/markdown-viewer'
import { useTranslation } from '@harnessio/ui/context'

import BranchCompareBannerList from '../components/branch-banner/branch-compare-banner-list'
import { CloneRepoDialog } from './components/clone-repo-dialog'
import { LanguageBar, LanguageStat } from './components/language-bar'
import SummaryPanel from './components/summary-panel'
import { RepoEmptyView } from './repo-empty-view'

// Local interface for README info to avoid external dependencies
interface ReadmeInfo {
  name: string
  path: string
  type: string
  content: string
}

interface RoutingProps {
  toRepoFiles: () => string
  toCommitDetails?: ({ sha }: { sha: string }) => string
  toRepoCommits: () => string
  toRepoBranches: () => string
  toRepoTags: () => string
  toRepoPullRequests: () => string
  navigateToProfileKeys: () => void
}

const DEFAULT_README_NAME = 'README.md'
const findReadmeNameInFiles = (files: RepoFile[]) => {
  return files.find(file => /^readme(\.md)?$/i.test(file?.name || ''))?.name
}
export interface RepoSummaryViewProps extends Partial<RoutingProps> {
  repoId: string
  spaceId: string
  selectedBranchOrTag: BranchSelectorListItem | null
  loading: boolean
  isSSHEnabled?: boolean
  isForkEnabled?: boolean
  filesList: FileItem[] | string[]
  navigateToFile: (path: string) => void
  repository?: RepoRepositoryOutput
  handleCreateToken: () => void
  // TODO: fix this
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  repoEntryPathToFileTypeMap: Map<string, any>
  files: RepoFile[]
  readmeInfo?: ReadmeInfo
  summaryDetails: {
    default_branch_commit_count?: number
    branch_count?: number
    tag_count?: number
    pull_req_summary?: { open_count: number } | undefined
  }
  gitRef?: string
  latestCommitInfo?: {
    userName: string
    avatarUrl?: string
    message: string
    timestamp: string
    sha: string | null
    signature?: TypesCommitSignature | null
  }
  saveDescription: (description: string) => void
  updateRepoError?: string
  isEditDialogOpen: boolean
  setEditDialogOpen: (value: boolean) => void
  currentBranchDivergence: CommitDivergenceType
  searchQuery: string
  setSearchQuery: (query: string) => void
  renderSidebarComponent?: React.ReactNode
  isRepoEmpty?: boolean
  branchSelectorRenderer: React.ReactElement
  toRepoFileDetails?: ({ path }: { path: string }) => string
  tokenGenerationError?: string | null
  refType?: BranchSelectorTab
  prCandidateBranches?: TypesBranchTable[]
  showContributeBtn?: boolean
  scheduleFileMetaFetch?: (paths: string[]) => void
  imageUrlTransform?: (url: string) => string
  languages?: LanguageStat[]
  upstream?: TypesRepositoryCore
  onFetchAndMerge?: () => void
  isFetchingUpstream?: boolean
}

export function RepoSummaryView({
  repoId,
  spaceId,
  selectedBranchOrTag,
  loading,
  filesList,
  navigateToFile,
  prCandidateBranches,
  repository,
  files,
  readmeInfo,
  summaryDetails: { default_branch_commit_count = 0, branch_count = 0, tag_count = 0, pull_req_summary },
  gitRef,
  latestCommitInfo,
  saveDescription,
  updateRepoError,
  isEditDialogOpen,
  setEditDialogOpen,
  currentBranchDivergence,
  handleCreateToken,
  toRepoFiles,
  toCommitDetails,
  navigateToProfileKeys,
  renderSidebarComponent,
  isRepoEmpty,
  branchSelectorRenderer,
  toRepoFileDetails,
  tokenGenerationError,
  refType = BranchSelectorTab.BRANCHES,
  showContributeBtn,
  scheduleFileMetaFetch,
  imageUrlTransform,
  isSSHEnabled,
  isForkEnabled,
  languages,
  upstream,
  onFetchAndMerge,
  isFetchingUpstream,
  ...props
}: RepoSummaryViewProps) {
  const { t } = useTranslation()
  // Helper function to construct README creation path
  const getReadmeCreationPath = useCallback(() => {
    return `${toRepoFiles?.()}/new/${selectedBranchOrTag?.name || repository?.default_branch}/~/?name=${DEFAULT_README_NAME}`
  }, [toRepoFiles, selectedBranchOrTag?.name, repository?.default_branch])

  // Helper function to construct README edit path
  const getReadmeEditPath = useCallback(() => {
    const existingName = findReadmeNameInFiles(files)
    const name = existingName ?? DEFAULT_README_NAME
    const action = existingName ? 'edit' : 'new'
    const gitReference = gitRef || selectedBranchOrTag?.name

    return `${toRepoFiles?.()}/${action}/${gitReference}/~/${name}`
  }, [toRepoFiles, findReadmeNameInFiles, files, gitRef, selectedBranchOrTag?.name])

  if (loading) {
    return (
      <SandboxLayout.Main fullWidth>
        <SandboxLayout.Content>
          <Skeleton.Table countColumns={3} countRows={10} />
        </SandboxLayout.Content>
      </SandboxLayout.Main>
    )
  }

  if (isRepoEmpty) {
    return (
      <RepoEmptyView
        sshUrl={repository?.git_ssh_url ?? 'could not fetch url'}
        httpUrl={repository?.git_url ?? 'could not fetch url'}
        repoName={repoId}
        projName={spaceId}
        tokenGenerationError={tokenGenerationError || undefined}
        gitRef={gitRef || selectedBranchOrTag?.name || ''}
        handleCreateToken={handleCreateToken}
        navigateToProfileKeys={navigateToProfileKeys}
        defaultBranchName={repository?.default_branch ?? 'main'}
      />
    )
  }

  return (
    <SandboxLayout.Main fullWidth>
      <SandboxLayout.Columns columnWidths="1fr 272px">
        <SandboxLayout.Column className="w-full min-w-0">
          <SandboxLayout.Content className="pr-cn-xl">
            {!isEmpty(prCandidateBranches) && (
              <>
                <BranchCompareBannerList
                  prCandidateBranches={prCandidateBranches}
                  defaultBranchName={repository?.default_branch || 'main'}
                  repoId={repoId}
                  spaceId={spaceId}
                />
                <Spacer size={4} />
              </>
            )}
            {(upstream || selectedBranchOrTag?.name !== repository?.default_branch) && (
              <>
                <BranchInfoBar
                  defaultBranchName={repository?.default_branch}
                  repoId={repoId}
                  spaceId={spaceId}
                  selectedBranchTag={selectedBranchOrTag ?? { name: '', sha: '' }}
                  currentBranchDivergence={{
                    ahead: currentBranchDivergence?.ahead || 0,
                    behind: currentBranchDivergence?.behind || 0
                  }}
                  refType={refType}
                  showContributeBtn={showContributeBtn}
                  upstream={upstream}
                  onFetchAndMerge={onFetchAndMerge}
                  isFetchingUpstream={isFetchingUpstream}
                />
                <Spacer size={4} />
              </>
            )}

            <ListActions.Root className="flex-wrap gap-y-cn-xs">
              <ListActions.Left className="max-w-full">
                <ButtonLayout className="grid w-full grid-cols-[auto,1fr]" horizontalAlign="start">
                  {cloneElement(branchSelectorRenderer, { className: 'w-full max-w-fit' })}
                  <SearchFiles
                    navigateToFile={navigateToFile}
                    filesList={filesList}
                    inputContainerClassName="max-w-80 min-w-40 w-full"
                  />
                </ButtonLayout>
              </ListActions.Left>
              <ListActions.Right>
                <ButtonLayout>
                  {refType === BranchSelectorTab.BRANCHES ? (
                    <Button variant="outline" asChild>
                      <Link
                        variant="secondary"
                        noHoverUnderline
                        className="relative grid grid-cols-[auto_1fr] items-center gap-cn-2xs"
                        to={`${spaceId ? `/${spaceId}` : ''}/repos/${repoId}/files/new/${gitRef || selectedBranchOrTag?.name || ''}/~/`}
                      >
                        <IconV2 name="plus" />
                        <span className="truncate">{t('views:repos.createFile', 'Create file')}</span>
                      </Link>
                    </Button>
                  ) : null}

                  {isForkEnabled && (
                    <Button variant="outline" asChild>
                      <Link
                        variant="secondary"
                        noHoverUnderline
                        className="relative grid grid-cols-[auto_1fr] items-center gap-cn-2xs"
                        to={`${spaceId ? `/${spaceId}` : ''}/repos/${repoId}/fork`}
                      >
                        <IconV2 name="git-fork" />
                        <span className="truncate">{t('views:repos.fork.title', 'Fork')}</span>
                      </Link>
                    </Button>
                  )}
                  <CloneRepoDialog
                    isSSHEnabled={isSSHEnabled}
                    sshUrl={repository?.git_ssh_url}
                    httpsUrl={repository?.git_url ?? 'could not fetch url'}
                    handleCreateToken={handleCreateToken}
                    tokenGenerationError={tokenGenerationError}
                  />
                </ButtonLayout>
              </ListActions.Right>
            </ListActions.Root>
            <Spacer size={4.5} />
            <Summary
              toCommitDetails={toCommitDetails}
              latestFile={{
                user: { name: latestCommitInfo?.userName || '', avatarUrl: latestCommitInfo?.avatarUrl },
                lastCommitMessage: latestCommitInfo?.message || '',
                timestamp: latestCommitInfo?.timestamp || '',
                sha: latestCommitInfo?.sha || '',
                signature: latestCommitInfo?.signature
              }}
              files={files}
              toRepoFileDetails={toRepoFileDetails}
              hideHeader
              scheduleFileMetaFetch={scheduleFileMetaFetch}
            />
            <Spacer size={5} />
            {/* README Section - Show existing content or Create README prompt */}
            {readmeInfo ? (
              // Existing README with content
              <>
                <StackedList.Root rounded="top">
                  <StackedList.Header>
                    <StackedList.Field
                      title={
                        <Text variant="caption-single-line-normal" color="foreground-1">
                          {t('views:repos.readme', 'README')}
                        </Text>
                      }
                    />
                    <StackedList.Field
                      title={
                        <Link
                          variant="secondary"
                          to={getReadmeEditPath()}
                          aria-label={t('views:repos.editReadme', 'Edit README')}
                        >
                          <IconV2 name="edit-pencil" size="sm" />
                        </Link>
                      }
                      right
                    />
                  </StackedList.Header>
                </StackedList.Root>
                <MarkdownViewer
                  source={readmeInfo.content}
                  withBorder
                  className="text-wrap"
                  imageUrlTransform={imageUrlTransform}
                />
              </>
            ) : (
              // No README content - show Create README prompt
              <StackedList.Root rounded="top">
                <StackedList.Header>
                  <StackedList.Field
                    title={
                      <Text variant="caption-single-line-normal" color="foreground-1">
                        {t('views:repos.readme', 'README')}
                      </Text>
                    }
                  />
                  <StackedList.Field
                    title={
                      <Link
                        variant="secondary"
                        to={getReadmeCreationPath()}
                        aria-label={t('views:repos.createReadme', 'Create README')}
                      >
                        <IconV2 name="plus" size="sm" />
                      </Link>
                    }
                    right
                  />
                </StackedList.Header>
                <StackedList.Item paddingY="xs" disableHover>
                  <NoData
                    imageName="no-data-folder"
                    title={t('views:repos.addReadme.title', 'Create a README')}
                    description={[
                      t(
                        'views:repos.addReadme.description',
                        'Help people interested in this repository understand your project by creating a README.'
                      )
                    ]}
                    primaryButton={{
                      label: t('views:repos.addReadme.button', 'Create a README'),
                      icon: 'plus',
                      to: getReadmeCreationPath()
                    }}
                    className="!gap-cn-3xs !py-cn-xs [&_.py-cn-4xl]:!py-cn-xs"
                  />
                </StackedList.Item>
              </StackedList.Root>
            )}
          </SandboxLayout.Content>
        </SandboxLayout.Column>
        <SandboxLayout.Column>
          <SandboxLayout.Content className="pl-0">
            <SummaryPanel
              title={t('views:repos.summary', 'Summary')}
              details={[
                {
                  id: '0',
                  name: t('views:repos.commits', 'Commits'),
                  count: default_branch_commit_count,
                  iconName: 'git-commit',
                  to: props.toRepoCommits?.() ?? '#'
                },
                {
                  id: '1',
                  name: t('views:repos.branches.title', 'Branches'),
                  count: branch_count,
                  iconName: 'git-branch',
                  to: props.toRepoBranches?.() ?? '#'
                },
                {
                  id: '2',
                  name: t('views:repos.tags', 'Tags'),
                  count: tag_count,
                  iconName: 'tag',
                  to: props.toRepoTags?.() ?? '#'
                },
                {
                  id: '3',
                  name: t('views:repos.openPullReq', 'Open pull requests'),
                  count: pull_req_summary?.open_count || 0,
                  iconName: 'git-pull-request',
                  to: props.toRepoPullRequests?.() ?? '#'
                }
              ]}
              timestamp={repository?.created ? new Date(repository.created).toISOString() : ''}
              description={repository?.description}
              tags={repository?.tags}
              saveDescription={saveDescription}
              updateRepoError={updateRepoError}
              isEditDialogOpen={isEditDialogOpen}
              setEditDialogOpen={setEditDialogOpen}
            />
            {!!languages?.length && (
              <>
                <Spacer size={5} />
                <Separator />
                <Spacer size={5} />
                <LanguageBar languages={languages} />
              </>
            )}
            {renderSidebarComponent}
          </SandboxLayout.Content>
        </SandboxLayout.Column>
      </SandboxLayout.Columns>
    </SandboxLayout.Main>
  )
}
