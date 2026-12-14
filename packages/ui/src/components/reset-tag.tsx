import { Tag, TagProps } from './tag'

type ResetTagProps = Omit<TagProps, 'theme'> & {
  theme?: Exclude<TagProps['theme'], 'plg'>
  onReset: () => void
  actionIcon?: never
  onActionClick?: never
}

export function ResetTag({ onReset, ...props }: ResetTagProps) {
  return <Tag {...props} actionIcon="xmark" onActionClick={onReset} />
}
