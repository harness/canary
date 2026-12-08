import { FC } from 'react'

import type { TextProps } from '@/components/text'

import { Layout } from './layout'
import { Skeleton } from './skeletons'
import { Text } from './text'

type GapSize = 'none' | '4xs' | '3xs' | '2xs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl'

/** Design-system defaults for metadata key–value rows (labels text-1, values text-3). */
export const statsPanelValueTextProps = { color: 'foreground-3' } as const satisfies Pick<TextProps<'span'>, 'color'>
export const statsPanelTimeAgoTextProps = statsPanelValueTextProps

export interface StatsPanelProps {
  /** Label/value pairs to display; `value` renders as "-" when omitted. */
  data: { label: string; value?: JSX.Element }[]
  /** Shows skeleton placeholders in place of values. */
  isLoading?: boolean
  /** Vertical gap between each label and its value. Defaults to `3xs`. */
  gap?: GapSize
}

/** Displays a wrapping row of label/value pairs; a missing value renders as "-" and `isLoading` shows skeletons in place of values. */
export const StatsPanel: FC<StatsPanelProps> = ({ data, isLoading = false, gap = '3xs' }) => {
  if (!data.length) return null

  return (
    <Layout.Flex wrap="wrap" gap="3xl">
      {data.map((stat, index) => (
        <Layout.Vertical gap={gap} key={index}>
          <Text color="foreground-1">{stat.label}</Text>
          {isLoading ? (
            <Skeleton.Typography className="w-16" />
          ) : (
            // Fixed min-h ensures consistent StatsPanel height across pages regardless of value content (text vs badge vs icon)
            <Text as="div" color="foreground-3" className="flex min-h-cn-5 items-center">
              {stat?.value ? stat.value : '-'}
            </Text>
          )}
        </Layout.Vertical>
      ))}
    </Layout.Flex>
  )
}
