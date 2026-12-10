import { ComponentType } from 'react'

import { lazyWithLoader } from '../lazy-with-loader'
import type { DiffViewerProps } from './diff-viewer'

export const DiffViewer: ComponentType<DiffViewerProps> = lazyWithLoader(
  () => import('./diff-viewer').then(module => ({ default: module.DiffViewer })),
  'DiffViewer'
)

export { DiffModeEnum } from '@git-diff-view/react'
export type { DiffViewerProps } from './diff-viewer'
