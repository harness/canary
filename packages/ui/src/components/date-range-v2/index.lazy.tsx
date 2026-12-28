import { ComponentType } from 'react'

import { lazyWithLoader } from '../lazy-with-loader'
import type { DateRangeV2ContentProps } from './date-range-v2'
import type { DateRangeV2Props } from './types'

export const DateRangeV2: ComponentType<DateRangeV2Props> = lazyWithLoader(
  () => import('./index').then(module => ({ default: module.DateRangeV2 })),
  'DateRangeV2'
)

export const DateRangeV2Content: ComponentType<DateRangeV2ContentProps> = lazyWithLoader(
  () => import('./index').then(module => ({ default: module.DateRangeV2Content })),
  'DateRangeV2Content'
)

export type * from './types'
