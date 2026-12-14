import { useCallback, useEffect, useState } from 'react'

import copy from 'clipboard-copy'

import { Tag, TagProps } from './tag'

type CopyTagProps = Omit<TagProps, 'theme'> & {
  theme?: Exclude<TagProps['theme'], 'plg'>
  actionIcon?: never
  onActionClick?: never
}

/** A Tag whose action button copies `value` to the clipboard and briefly shows a check icon. Accepts Tag props except `actionIcon` and `onActionClick`. */
export function CopyTag({ ...props }: CopyTagProps) {
  const { value } = props

  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let timeoutId: number

    if (copied) {
      timeoutId = window.setTimeout(() => setCopied(false), 1000)
    }

    return () => {
      clearTimeout(timeoutId)
    }
  }, [copied])

  const handleCopy = useCallback(() => {
    copy(value).then(() => {
      setCopied(true)
    })
  }, [value])

  return <Tag {...props} actionIcon={copied ? 'check' : 'copy'} onActionClick={handleCopy} />
}
