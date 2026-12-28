import { CSSProperties, useCallback, useEffect, useState } from 'react'

import { HighlighterType } from '@/types'
import { DiffFile, DiffModeEnum, DiffView } from '@git-diff-view/react'
import { getDiffViewHighlighter } from '@git-diff-view/shiki'
import { debounce } from 'lodash-es'

export interface ChatDiffViewerProps {
  /** The diff to show, as a unified diff hunk string. When empty, no diff is shown. A diff that cannot be parsed shows a browser alert with the error. */
  data: string
  /** Do not set. The diff always renders in unified layout, whatever this is set to. */
  mode?: DiffModeEnum
  /** Language used for syntax highlighting, such as 'go' or 'ts'. Defaults to 'go', so set it for any other language. */
  lang?: string
  /** File name shown in a header above the diff. The header is hidden when omitted. */
  fileName?: string
}

/**
 * Read-only, syntax-highlighted diff of one file, with an optional file name header.
 *
 * @whenToUse A diff shown inside the conversation of a simple chat column.
 * @whenToNotUse A diff reviewed in the Harness AI chat panel or anywhere outside chat. Use DiffViewer, as the ai-suggestions pattern describes.
 */
export const ChatDiffViewer = ({ data, mode = 4, lang = 'go', fileName }: ChatDiffViewerProps) => {
  const [, setLoading] = useState(false)
  const [diffFileInstance, setDiffFileInstance] = useState<DiffFile>()
  const [highlighter, setHighlighter] = useState<HighlighterType>()

  useEffect(() => {
    const init = async () => {
      setLoading(true)
      try {
        const shikiHighlighter = await getDiffViewHighlighter()
        if (shikiHighlighter) {
          setHighlighter(shikiHighlighter as HighlighterType)
        }
      } finally {
        setLoading(false)
      }
    }
    init()
  }, [setLoading])

  const setDiffInstanceCb = useCallback(
    debounce((lang: string, diffString: string, content?: string) => {
      if (!diffString) {
        setDiffFileInstance(undefined)
        return
      }
      const data = DiffFile.createInstance({
        newFile: { fileLang: lang, content: content },
        hunks: [diffString]
      })
      try {
        data?.init()
        if (mode === DiffModeEnum.Split) {
          data?.buildSplitDiffLines()
        } else {
          data?.buildUnifiedDiffLines()
        }

        setDiffFileInstance(data)
      } catch (e) {
        alert((e as Error).message)
      }
    }, 100),
    []
  )

  useEffect(() => {
    if (data) {
      setDiffInstanceCb(lang, data)
    }
  }, [data, lang, setDiffInstanceCb])

  return (
    <div className="mr-[28px] mt-cn-sm flex flex-col rounded-cn-3 border border-cn-2 bg-cn-1">
      {fileName && (
        <span className="rounded-inherit border-b border-cn-2 bg-cn-2 p-cn-md text-cn-size-2 font-medium text-cn-1">
          {fileName}
        </span>
      )}
      {diffFileInstance && (
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        <DiffView
          style={{ '--diff-plain-lineNumber--': 'var(--cn-bg-1)' } as CSSProperties}
          className="w-full text-cn-1"
          diffFile={diffFileInstance}
          diffViewFontSize={12.6}
          diffViewHighlight={true}
          diffViewMode={4}
          registerHighlighter={highlighter}
          diffViewWrap={false}
        />
      )}
    </div>
  )
}
