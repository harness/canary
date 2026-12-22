import { forwardRef, PropsWithChildren, ReactElement } from 'react'

import { createRequire } from 'node:module'
import { resolve } from 'node:path'

import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import { PullRequestComparePage, PullRequestComparePageProps } from './pull-request-compare-page'

const require = createRequire(resolve(process.cwd(), 'package.json'))
const { render, unmountComponentAtNode } = require('react-dom') as {
  render: (element: ReactElement, container: Element) => void
  unmountComponentAtNode: (container: Element) => boolean
}
const { act } = require('react-dom/test-utils') as { act: (callback: () => void) => void }

vi.mock('@views', () => ({
  CommitsList: () => null,
  PullRequestSideBar: () => null,
  SandboxLayout: {
    Main: ({ children }: PropsWithChildren<unknown>) => <main>{children}</main>,
    Content: ({ children }: PropsWithChildren<unknown>) => <div>{children}</div>
  }
}))

vi.mock('@views/repo/pull-request/compare/components/pull-request-compare-button', () => ({
  default: () => <button>Create pull request</button>
}))

vi.mock('@views/repo/pull-request/compare/components/pull-request-compare-form', () => ({
  default: forwardRef<HTMLFormElement>(function PullRequestCompareFormMock(_, ref) {
    return <form ref={ref} />
  })
}))

vi.mock('./components/pull-request-compare-diff-list', () => ({
  default: () => null
}))

const defaultProps: PullRequestComparePageProps = {
  onFormSubmit: () => undefined,
  onFormDraftSubmit: () => undefined,
  onFormCancel: () => undefined,
  apiError: 'merge check failed',
  isLoading: false,
  isSuccess: false,
  mergeability: false,
  onSelectCommit: () => undefined,
  diffData: [],
  diffStats: { commits: 0 },
  isBranchSelected: true,
  prBranchCombinationExists: null,
  useRepoCommitsStore: () => ({
    commits: [],
    totalPages: 0,
    setCommits: () => undefined,
    page: 1,
    setPage: () => undefined,
    selectedCommit: { title: '', sha: '' }
  }),
  searchCommitQuery: null,
  setSearchCommitQuery: () => undefined,
  handleAddReviewer: () => undefined,
  handleAddUserGroupReviewer: () => undefined,
  handleDeleteReviewer: () => undefined,
  handleDeleteUserGroupReviewer: () => undefined,
  setDesc: () => undefined,
  setSearchLabelQuery: () => undefined,
  editLabelsProps: { to: '/labels' },
  branchSelectorRenderer: <div>Branch selector</div>,
  principalProps: {},
  onGetFullDiff: async () => '',
  sourceBranch: 'feature',
  targetBranch: 'main'
}

let container: HTMLDivElement

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
})

beforeEach(() => {
  container = document.createElement('div')
  document.body.appendChild(container)
})

afterEach(() => {
  act(() => {
    unmountComponentAtNode(container)
  })
  container.remove()
})

const renderComparePage = (props: Partial<PullRequestComparePageProps> = {}) => {
  act(() => {
    render(<PullRequestComparePage {...defaultProps} {...props} />, container)
  })

  return container
}

const hasCreateAction = (element: HTMLElement) =>
  Array.from(element.querySelectorAll('button')).some(button => button.textContent === 'Create pull request')

describe('PullRequestComparePage mergeability message', () => {
  it('shows no-new-commits guidance instead of unavailable PR creation copy for identical branches', () => {
    const page = renderComparePage()

    expect(page.textContent).toContain('Head branch doesn’t contain any new commits.')
    expect(page.textContent).toContain('There isn’t anything to compare')
    expect(page.textContent).not.toContain('Can’t be merged.')
    expect(page.textContent).not.toContain('You can still create the pull request.')
    expect(hasCreateAction(page)).toBe(false)
  })

  it('preserves merge conflict guidance and the create action when commits exist', () => {
    const page = renderComparePage({ diffStats: { commits: 1 } })

    expect(page.textContent).toContain('Can’t be merged.')
    expect(page.textContent).toContain('You can still create the pull request.')
    expect(hasCreateAction(page)).toBe(true)
    expect(page.textContent).not.toContain('Head branch doesn’t contain any new commits.')
  })
})
