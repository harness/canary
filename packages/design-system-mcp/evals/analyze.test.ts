import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

import type { DesignSystemContent } from '../src/content'
import { analyzeRun, guessLog, parseTranscript, parseTscOutput, renderSummary, scanJsx } from './analyze'

const content: DesignSystemContent = {
  package: '@harnessio/ui',
  version: '1',
  guidelines: {},
  components: Object.fromEntries(
    ['Text', 'TextArea', 'Table', 'DataTable', 'Input', 'FormInput', 'Dialog'].map(name => [
      name,
      { name, aliases: [], summary: '', confidence: 'guided', intro: '', sections: [] }
    ])
  )
}

const run = {
  task: 1,
  run: 1,
  arm: 'mcp' as const,
  outputFile: 'Task1.tsx',
  source: '<Text />',
  transcript: { calls: [], finalText: '' },
  tscOutput: '',
  content
}

describe('saved transcripts', () => {
  it('keeps valid calls and reports missing telemetry without breaking the batch summary', () => {
    const dir = mkdtempSync(join(tmpdir(), 'eval-transcript-'))
    try {
      const path = join(dir, 'transcript.jsonl')
      const lines = [
        'truncated',
        'null',
        JSON.stringify({
          message: { content: [null, { type: 'tool_use', id: '1', name: 'Read', input: { file_path: 'text.d.ts' } }] }
        }),
        JSON.stringify({ message: { content: [{ type: 'tool_result', tool_use_id: '1', content: 'example' }] } }),
        JSON.stringify({ type: 'result', result: 'Text', num_turns: 0, total_cost_usd: null, duration_ms: 'unknown' })
      ]
      writeFileSync(path, lines.join('\n'))
      const transcript = parseTranscript(path)
      expect(transcript).toMatchObject({
        calls: [{ name: 'Read', input: { file_path: 'text.d.ts' }, result: 'example' }],
        finalText: 'Text',
        turns: 0,
        costUsd: undefined,
        durationMs: undefined
      })
      const summary = renderSummary([analyzeRun({ ...run, transcript })], content)
      expect(summary).toContain('| 0 | - | - |')
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})

describe('JSX analysis', () => {
  it.each(['"', "'"])('stops at the end of a truncated %s attribute without rescanning the file', quote => {
    expect(scanJsx(`const view = <Text\n  title=${quote}unfinished`)).toMatchObject([
      { component: 'Text', props: ['title'], startLine: 1, endLine: 2 }
    ])
  })

  it('uses opening tag ranges, even with nested text, comments, generics and spreads', () => {
    const source = `// <Fake hidden />
const markup = "<Ignored title />"
const view = <Dialog.Content
  description={show && <Text color="muted">Don't save</Text>}
  {...props} /* } " */ open title = "Discard?"
>
  <DataTable<Row> rows={items.map(item => ({...item}))} />
</Dialog.Content>`
    expect(scanJsx(source)).toMatchObject([
      { component: 'Dialog', member: 'Content', props: ['description', 'open', 'title'], startLine: 3, endLine: 6 },
      { component: 'Text', props: ['color'], startLine: 4, endLine: 4 },
      { component: 'DataTable', props: ['rows'], startLine: 7, endLine: 7 }
    ])
  })

  it('attributes diagnostics only to the innermost tag at the reported file and column', () => {
    const source = '<Dialog.Content title={<Text bad />} />'
    const result = analyzeRun({
      ...run,
      source,
      tscExitCode: 2,
      tscOutput: `Task1.tsx(1,${source.indexOf('bad') + 1}): error TS2322: Property 'bad' does not exist.
other.tsx(1,3): error TS2322: Property 'title' does not exist.`
    })
    expect(result.tscFailure).toBeUndefined()
    expect(result.tscErrors.map(error => error.component)).toEqual(['Text', undefined])
    expect(result.props).toMatchObject([
      { prop: 'title', typeError: false },
      { prop: 'bad', typeError: true }
    ])
  })

  it('reads JSX in fenced and inline examples, including props after an arrow function', () => {
    const source = '<><Dialog.Content open title="OK" /><Text color="muted" hidden /></>'
    const call = {
      name: 'mcp__harness-design-system__get_guideline',
      input: {},
      result: [
        '# Example',
        '```tsx',
        '<Dialog.Content onClick={() => close()} open title="OK" />',
        '```',
        'Use `<Text color="muted" />`.'
      ].join('\n'),
      isError: false
    }
    const result = analyzeRun({
      ...run,
      source,
      transcript: { calls: [call, { ...call, isError: true, result: '<Text hidden />' }], finalText: '' }
    })
    expect(result.props.map(prop => [prop.prop, prop.status])).toEqual([
      ['open', 'read'],
      ['title', 'read'],
      ['color', 'read'],
      ['hidden', 'undocumented']
    ])
  })

  it('recognizes standalone JSX after setup code without losing nested examples', () => {
    const call = {
      name: 'mcp__harness-design-system__get_guideline',
      input: {},
      result: [
        '```tsx',
        'const { isSubmitting } = formMethods.formState',
        '',
        '<Dialog.Root open={open} onOpenChange={setOpen}>',
        '  <Text color="muted">Example</Text>',
        '</Dialog.Root>',
        '```'
      ].join('\n'),
      isError: false
    }
    const result = analyzeRun({
      ...run,
      source: '<Dialog.Root open onOpenChange={setOpen}><Text color="muted" /></Dialog.Root>',
      transcript: { calls: [call], finalText: '' }
    })
    expect(result.props.map(prop => prop.status)).toEqual(['read', 'read', 'read'])
  })

  it('matches literal names in the report without evaluating catalog text as a regular expression', () => {
    const components = Object.fromEntries(
      ['Text', 'TextArea', 'Widget[', 'A.B', 'Input+'].map(name => [name, content.components.Text])
    )
    const result = analyzeRun({
      ...run,
      content: { ...content, components },
      transcript: { calls: [], finalText: 'TextArea, Widget[ and Input+ with AxB.' }
    })
    expect(result.reportMentions).toEqual(['TextArea', 'Widget[', 'Input+'])
  })

  it('credits only complete component names and prefers the longest matching name', () => {
    const calls = ['TextArea', 'DataTable', 'FormInput', 'FormInputProps', 'Table|DataTable', 'Text'].map(pattern => ({
      name: 'Grep',
      input: { path: 'node_modules/index.d.ts', pattern },
      result: '',
      isError: false
    }))
    const result = analyzeRun({
      ...run,
      source: '<><Text/><Table/><Input/><TextArea/><DataTable/><FormInput/></>',
      transcript: { calls, finalText: '' }
    })
    expect(result.dtsLookups.map(lookup => lookup.component)).toEqual([
      'TextArea',
      'DataTable',
      'FormInput',
      undefined,
      'DataTable',
      'Text'
    ])
    expect(guessLog([result], content)[0]).toMatchObject({ component: 'DataTable', score: 2 })
  })
})

describe('typecheck results', () => {
  it('retains global and located errors from the same compiler invocation', () => {
    expect(parseTscOutput('error TS2688: Missing types\r\nTask1.tsx(2,5): error TS2304: Unknown name')).toEqual([
      { code: 'TS2688', message: 'Missing types' },
      { file: 'Task1.tsx', line: 2, column: 5, code: 'TS2304', message: 'Unknown name' }
    ])
  })

  it.each([
    '',
    'unexpected compiler failure',
    'error TS18003: No inputs',
    'tsconfig.grade.json(1,2): error TS5023: Unknown option'
  ])('flags a nonzero exit without a source diagnostic (%s)', tscOutput => {
    const result = analyzeRun({ ...run, tscOutput, tscExitCode: 1 })
    expect(result.tscExitCode).toBe(1)
    expect(result.tscFailure).toContain('code 1')
    expect(result.tscErrors.some(error => error.component)).toBe(false)
    const summary = renderSummary([result], content)
    expect(summary).toContain('| yes | failed |')
    expect(summary).toContain('Runner failures')
    expect(summary).not.toContain('Guess log (mcp)')
  })

  it('does not count partial results from a failed agent or a terminated compiler in the ranking', () => {
    const stopped = analyzeRun({
      ...run,
      source: '<Table />',
      tscExitCode: null,
      tscFailure: 'tsc: terminated by SIGKILL'
    })
    const partial = analyzeRun({ ...run, run: 2, source: '<Input />', agentFailure: 'claude: exit 1' })
    const healthy = analyzeRun({ ...run, run: 3, tscExitCode: 0 })
    const summary = renderSummary([stopped, partial, healthy], content)
    expect(summary).toContain('tsc: terminated by SIGKILL')
    expect(summary).toContain('claude: exit 1')
    expect(summary).toContain('| Text |')
    expect(summary).not.toContain('| Table |')
    expect(summary).not.toContain('| Input |')
  })

  it('renders a failure report even when no jobs could be graded', () => {
    const summary = renderSummary([], content, ['mcp-task1-run1: could not prepare job'])
    expect(summary).toContain('Runner failures')
    expect(summary).toContain('mcp-task1-run1: could not prepare job')
    expect(summary).not.toContain('Guess log')
  })

  it('keeps successful checks and ordinary source errors in the guess log', () => {
    const ok = analyzeRun({ ...run, tscExitCode: 0 })
    const errored = analyzeRun({
      ...run,
      run: 2,
      tscExitCode: 2,
      tscOutput: 'Task1.tsx(1,2): error TS2304: Unknown name'
    })
    expect(guessLog([ok, errored], content)).toMatchObject([{ component: 'Text', typeErrors: 1 }])
    const summary = renderSummary([ok, errored], content)
    expect(summary).not.toContain('Runner failures')
    expect(summary).toContain('Guess log (mcp)')
  })
})
