import { DiffModeEnum as UpstreamDiffModeEnum } from '@git-diff-view/react'

import { DiffModeEnum } from '../diff-mode-enum'

const upstreamMode: UpstreamDiffModeEnum = DiffModeEnum.Split

describe('DiffModeEnum', () => {
  it('preserves the upstream values and assignability', () => {
    expect(upstreamMode).toBe(UpstreamDiffModeEnum.Split)
    expect({ ...DiffModeEnum }).toEqual({ ...UpstreamDiffModeEnum })
  })
})
