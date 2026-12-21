import { readFileSync } from 'node:fs'

import * as ts from 'typescript'

import type { DesignSystemContent } from '../src/content'

export interface ToolCall {
  name: string
  input: Record<string, unknown>
  result: string
  isError: boolean
}

export interface Transcript {
  calls: ToolCall[]
  finalText: string
  turns?: number
  costUsd?: number
  durationMs?: number
}

export interface JsxTag {
  component: string
  member?: string
  props: string[]
  startLine: number
  startColumn: number
  endLine: number
  endColumn: number
}

export type PropStatus = 'read' | 'unread' | 'undocumented'

export interface PropUse {
  component: string
  member?: string
  prop: string
  status: PropStatus
  typeError: boolean
}

export interface TypeError {
  file?: string
  line?: number
  column?: number
  code: string
  message: string
  component?: string
}

export interface RunAnalysis {
  task: number
  run: number
  arm: 'mcp' | 'control'
  outputFile?: string
  agentFailure?: string
  tscFailure?: string
  tscExitCode?: number | null
  tscErrors: TypeError[]
  ruleBreaks: string[]
  mcpCalls: string[]
  dtsLookups: { tool: string; target: string; component?: string }[]
  deniedCalls: string[]
  components: string[]
  props: PropUse[]
  reportMentions: string[]
  finalText: string
  turns?: number
  costUsd?: number
  durationMs?: number
}

const IGNORED_PROPS = new Set(['key', 'ref'])

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

const finiteNumber = (value: unknown): number | undefined =>
  typeof value === 'number' && Number.isFinite(value) ? value : undefined

export function parseTranscript(path: string): Transcript {
  const lines = readFileSync(path, 'utf8').split('\n').filter(Boolean)
  const calls = new Map<string, ToolCall>()
  const order: string[] = []
  let finalText = ''
  let turns: number | undefined
  let costUsd: number | undefined
  let durationMs: number | undefined

  for (const line of lines) {
    let event: unknown
    try {
      event = JSON.parse(line)
    } catch {
      continue
    }
    if (!isRecord(event)) continue
    if (event.type === 'result') {
      finalText = typeof event.result === 'string' ? event.result : ''
      turns = finiteNumber(event.num_turns)
      costUsd = finiteNumber(event.total_cost_usd)
      durationMs = finiteNumber(event.duration_ms)
      continue
    }
    if (!isRecord(event.message) || !Array.isArray(event.message.content)) continue
    for (const block of event.message.content) {
      if (!isRecord(block)) continue
      if (block.type === 'tool_use' && typeof block.id === 'string' && typeof block.name === 'string') {
        const input = isRecord(block.input) ? block.input : {}
        calls.set(block.id, { name: block.name, input, result: '', isError: false })
        order.push(block.id)
      }
      if (block.type === 'tool_result' && typeof block.tool_use_id === 'string') {
        const call = calls.get(block.tool_use_id)
        if (!call) continue
        call.result = resultText(block.content)
        call.isError = Boolean(block.is_error)
      }
    }
  }
  return { calls: order.map(id => calls.get(id)!), finalText, turns, costUsd, durationMs }
}

function resultText(content: unknown): string {
  if (typeof content === 'string') return content
  if (!Array.isArray(content)) return ''
  return content.map(part => (typeof part?.text === 'string' ? part.text : '')).join('\n')
}

export function scanJsx(source: string): JsxTag[] {
  const file = ts.createSourceFile('output.tsx', source, ts.ScriptTarget.Latest, false, ts.ScriptKind.TSX)
  const tags: JsxTag[] = []
  function visit(node: ts.Node): void {
    if (ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) {
      const match = /^([A-Z]\w*)(?:\.([A-Z]\w*))?$/.exec(node.tagName.getText(file))
      if (match) {
        const start = file.getLineAndCharacterOfPosition(node.getStart(file))
        const end = file.getLineAndCharacterOfPosition(node.end)
        tags.push({
          component: match[1],
          member: match[2],
          props: node.attributes.properties.filter(ts.isJsxAttribute).map(prop => prop.name.getText(file)),
          startLine: start.line + 1,
          startColumn: start.character + 1,
          endLine: end.line + 1,
          endColumn: end.character + 1
        })
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(file)
  return tags
}

export function parseTscOutput(output: string): TypeError[] {
  const errors: TypeError[] = []
  for (const line of output.split(/\r?\n/)) {
    const match = /^(?:(.+)\((\d+),(\d+)\):\s*)?error (TS\d+): (.*)$/.exec(line)
    if (!match) continue
    const [, file, row, column, code, message] = match
    errors.push(file ? { file, line: Number(row), column: Number(column), code, message } : { code, message })
  }
  return errors
}

function containsError(tag: JsxTag, { line, column }: TypeError): boolean {
  if (!line || !column) return false
  return (
    (line > tag.startLine || (line === tag.startLine && column >= tag.startColumn)) &&
    (line < tag.endLine || (line === tag.endLine && column < tag.endColumn))
  )
}

export function checkRules(source: string): string[] {
  const checks: [string, RegExp][] = [
    ['no-color-literals', /#[0-9a-fA-F]{3,8}\b|\b(?:rgb|rgba|hsl|hsla|oklch)\(/],
    ['no-arbitrary-values', /\b[\w:-]+-\[[^\]]+\]/],
    ['no-inline-style', /\bstyle=\{/],
    ['no-raw-elements', /<(?:input|textarea|select|label|button|table|dialog)\b/],
    [
      'no-palette-colors',
      /\b(?:bg|text|border)-(?:white|black|(?:red|blue|green|purple|gray|yellow|orange|pink)-\d{2,3})\b/
    ]
  ]
  const breaks = checks.filter(([, pattern]) => pattern.test(source)).map(([rule]) => rule)
  const allowedImports =
    /^(?:@harnessio\/ui\/[\w-]+|react|react-hook-form|@tanstack\/react-table|@hookform\/resolvers\/[\w/]+|zod)$/
  for (const match of source.matchAll(/from\s+['"]([^'"]+)['"]/g)) {
    if (!match[1].startsWith('.') && !allowedImports.test(match[1])) breaks.push(`public-imports: ${match[1]}`)
  }
  return breaks
}

function resolveComponent(content: DesignSystemContent, name: string): string | undefined {
  const needle = name.trim().toLowerCase()
  const docs = Object.values(content.components)
  return (docs.find(doc => doc.name.toLowerCase() === needle) ?? docs.find(doc => doc.aliases.includes(needle)))?.name
}

const fullDoc = (content: DesignSystemContent, name: string): string => {
  const doc = content.components[name]
  return doc ? [doc.intro, ...doc.sections.map(section => section.body)].join('\n') : ''
}

const mentionsProp = (text: string, prop: string): boolean => text.includes(`\`${prop}\``) || text.includes(`${prop}=`)

const propKey = (tag: JsxTag, prop: string): string => `${tag.component}.${tag.member ?? ''}.${prop}`

function exampleProps(calls: ToolCall[]): Set<string> {
  const props = new Set<string>()
  for (const call of calls) {
    if (call.isError) continue
    // Keep fenced examples intact, including any template strings inside them.
    const snippets = call.result
      .split('```')
      .flatMap((block, i) => (i % 2 ? [block.replace(/^\w*\r?\n/, '')] : block.split('`')))
    for (const code of snippets) {
      if (!code.includes('<')) continue
      // Guidelines also pair setup code with a standalone JSX example. Without a
      // statement boundary TypeScript can interpret the opening tag as a comparison.
      const standalone = code.split(/\r?\n[ \t]*\r?\n(?=[ \t]*<[A-Z])/).slice(1)
      for (const tag of [code, ...standalone].flatMap(scanJsx)) {
        for (const prop of tag.props) props.add(propKey(tag, prop))
      }
    }
  }
  return props
}

function mentionsName(text: string, name: string): boolean {
  if (!name) return false
  for (let i = text.indexOf(name); i !== -1; i = text.indexOf(name, i + 1)) {
    if (!/[\w$]/.test(text[i - 1] ?? '') && !/[\w$]/.test(text[i + name.length] ?? '')) return true
  }
  return false
}

export function analyzeRun(options: {
  task: number
  run: number
  arm: 'mcp' | 'control'
  transcript: Transcript
  source?: string
  outputFile?: string
  tscOutput: string
  tscExitCode?: number | null
  tscFailure?: string
  agentFailure?: string
  content: DesignSystemContent
}): RunAnalysis {
  const { transcript, source = '', content } = options
  const mcpCalls = transcript.calls.filter(call => call.name.startsWith('mcp__harness-design-system__'))
  const fetched = new Map<string, string>()
  for (const call of mcpCalls) {
    if (!call.name.endsWith('get_component') || call.isError) continue
    const name = resolveComponent(content, String(call.input.name ?? ''))
    if (name) fetched.set(name, `${fetched.get(name) ?? ''}\n${call.result}`)
  }
  const examples = exampleProps(mcpCalls)

  const tags = scanJsx(source).filter(tag => content.components[tag.component])
  // Visit inner tags first when a diagnostic also lies inside an outer tag's prop expression.
  const innerFirst = [...tags].reverse()
  const tscErrors = parseTscOutput(options.tscOutput)
  for (const error of tscErrors) {
    if (options.outputFile && error.file !== options.outputFile) continue
    error.component = innerFirst.find(tag => containsError(tag, error))?.component
  }
  const { tscExitCode } = options
  const configError = tscErrors.some(error => !error.file || error.file.endsWith('.json'))
  let tscFailure = options.tscFailure
  if (!tscFailure && tscExitCode !== undefined && tscExitCode !== 0 && (!tscErrors.length || configError)) {
    const reason = tscExitCode === null ? 'did not complete' : `exited with code ${tscExitCode}`
    tscFailure = `tsc ${reason}. See tsc.txt for details.`
  }

  const seen = new Set<string>()
  const props: PropUse[] = []
  for (const tag of tags) {
    for (const prop of tag.props) {
      const key = propKey(tag, prop)
      if (IGNORED_PROPS.has(prop) || prop.startsWith('data-') || seen.has(key)) continue
      seen.add(key)
      const readText = fetched.get(tag.component) ?? ''
      const status: PropStatus =
        mentionsProp(readText, prop) || examples.has(key)
          ? 'read'
          : mentionsProp(fullDoc(content, tag.component), prop)
            ? 'unread'
            : 'undocumented'
      const typeError = tscErrors.some(
        error => error.component === tag.component && containsError(tag, error) && error.message.includes(`'${prop}'`)
      )
      props.push({ component: tag.component, member: tag.member, prop, status, typeError })
    }
  }

  const components = [...new Set(tags.map(tag => tag.component))]
  const longestFirst = [...components].sort((a, b) => b.length - a.length)
  const dtsLookups = transcript.calls
    .filter(call => ['Read', 'Grep', 'Glob'].includes(call.name))
    .map(call => {
      const target = String(call.input.file_path ?? call.input.path ?? '') + ' ' + String(call.input.pattern ?? '')
      const words = new Set(target.match(/[\w$]+/g))
      return { tool: call.name, target: target.trim(), component: longestFirst.find(name => words.has(name)) }
    })
    .filter(lookup => lookup.target.includes('node_modules') || lookup.target.includes('.d.ts'))

  return {
    task: options.task,
    run: options.run,
    arm: options.arm,
    outputFile: options.outputFile,
    agentFailure: options.agentFailure,
    tscFailure,
    tscExitCode,
    tscErrors,
    ruleBreaks: source ? checkRules(source) : ['no-output'],
    mcpCalls: mcpCalls.map(
      call => `${call.name.replace('mcp__harness-design-system__', '')} ${JSON.stringify(call.input)}`
    ),
    dtsLookups,
    deniedCalls: transcript.calls
      .filter(call => call.isError && /permission|denied|not allowed/i.test(call.result))
      .map(call => `${call.name} ${JSON.stringify(call.input).slice(0, 160)}`),
    components,
    props,
    reportMentions: Object.keys(content.components).filter(name => mentionsName(transcript.finalText, name)),
    finalText: transcript.finalText,
    turns: transcript.turns,
    costUsd: transcript.costUsd,
    durationMs: transcript.durationMs
  }
}

export interface GuessLogRow {
  component: string
  confidence: string
  tasksTouched: number
  dtsLookups: number
  unread: number
  undocumented: number
  typeErrors: number
  reportMentions: number
  score: number
}

export function guessLog(runs: RunAnalysis[], content: DesignSystemContent): GuessLogRow[] {
  const names = new Set(runs.flatMap(run => run.components))
  const rows = [...names].map(component => {
    const touching = runs.filter(run => run.components.includes(component))
    const count = (pick: (run: RunAnalysis) => number): number => touching.reduce((sum, run) => sum + pick(run), 0)
    const row = {
      component,
      confidence: content.components[component]?.confidence ?? 'unknown',
      tasksTouched: new Set(touching.map(run => run.task)).size,
      dtsLookups: count(run => run.dtsLookups.filter(lookup => lookup.component === component).length),
      unread: count(run => run.props.filter(p => p.component === component && p.status === 'unread').length),
      undocumented: count(
        run => run.props.filter(p => p.component === component && p.status === 'undocumented').length
      ),
      typeErrors: count(run => run.tscErrors.filter(error => error.component === component).length),
      reportMentions: touching.filter(run => run.reportMentions.includes(component)).length,
      score: 0
    }
    row.score = row.dtsLookups + row.undocumented + row.typeErrors
    return row
  })
  return rows.sort((a, b) => b.score - a.score || a.component.localeCompare(b.component))
}

const table = (header: string[], rows: (string | number)[][]): string =>
  [
    `| ${header.join(' | ')} |`,
    `|${header.map(() => '---').join('|')}|`,
    ...rows.map(row => `| ${row.join(' | ')} |`)
  ].join('\n')

export function renderSummary(runs: RunAnalysis[], content: DesignSystemContent, jobFailures: string[] = []): string {
  const sorted = [...runs].sort((a, b) => a.arm.localeCompare(b.arm) || a.task - b.task || a.run - b.run)
  const runRows = sorted.map(run => [
    run.arm,
    run.task,
    run.run,
    run.outputFile ? 'yes' : 'no',
    run.tscFailure ? 'failed' : run.outputFile ? run.tscErrors.length : '-',
    run.ruleBreaks.join(', ') || '-',
    run.mcpCalls.length,
    run.dtsLookups.length,
    run.props.filter(p => p.status !== 'read').length,
    run.turns ?? '-',
    run.costUsd === undefined ? '-' : `$${run.costUsd.toFixed(2)}`,
    run.durationMs === undefined ? '-' : `${Math.round(run.durationMs / 1000)}s`
  ])

  const sections = [
    '# Eval results',
    '**Runs**',
    table(
      [
        'Arm',
        'Task',
        'Run',
        'Output',
        'Type errors',
        'Rule breaks',
        'MCP calls',
        '.d.ts lookups',
        'Props not read',
        'Turns',
        'Cost',
        'Time'
      ],
      runRows
    )
  ]

  const failures = sorted.flatMap(run =>
    [run.agentFailure, run.tscFailure]
      .filter(Boolean)
      .map(reason => `- ${run.arm} task ${run.task} run ${run.run}: ${reason}`)
  )
  failures.push(...jobFailures.map(message => `- ${message}`))
  if (failures.length) sections.push('**Runner failures** (excluded from the guess log)', failures.join('\n'))

  for (const arm of ['mcp', 'control'] as const) {
    const armRuns = runs.filter(run => run.arm === arm && !run.agentFailure && !run.tscFailure)
    if (armRuns.length === 0) continue
    const rows = guessLog(armRuns, content)
    sections.push(
      `**Guess log (${arm})**`,
      'Score = .d.ts lookups + undocumented props + type errors. Unread props are shown but not scored: the docs had them and the agent skipped them.',
      table(
        [
          'Component',
          'Confidence',
          'Tasks',
          '.d.ts lookups',
          'Unread props',
          'Undocumented props',
          'Type errors',
          'Named in report',
          'Score'
        ],
        rows.map(row => [
          row.component,
          row.confidence,
          row.tasksTouched,
          row.dtsLookups,
          row.unread,
          row.undocumented,
          row.typeErrors,
          row.reportMentions,
          row.score
        ])
      )
    )
  }

  const notRead = runs.flatMap(run =>
    run.props
      .filter(p => p.status !== 'read')
      .map(p => [
        run.arm,
        run.task,
        run.run,
        `${p.component}${p.member ? `.${p.member}` : ''}`,
        `\`${p.prop}\``,
        p.status,
        run.tscFailure ? 'unknown' : p.typeError ? 'yes' : 'no'
      ])
  )
  if (notRead.length) {
    sections.push(
      '**Props the agent used without reading them in the MCP**',
      '`unread` props appear in docs the agent did not fetch. `undocumented` props are absent from the docs. Check the declarations to verify support.',
      table(['Arm', 'Task', 'Run', 'Component', 'Prop', 'Status', 'Type error'], notRead)
    )
  }

  const errors = runs.flatMap(run =>
    run.tscErrors.map(error => [
      run.arm,
      run.task,
      run.run,
      error.file ? `${error.file}:${error.line}:${error.column}` : '-',
      error.code,
      error.component ?? '-',
      error.message.replace(/\|/g, '\\|')
    ])
  )
  if (errors.length)
    sections.push('**Type errors**', table(['Arm', 'Task', 'Run', 'Location', 'Code', 'Component', 'Message'], errors))

  const denied = runs.flatMap(run =>
    run.deniedCalls.map(call => `- ${run.arm} task ${run.task} run ${run.run}: ${call}`)
  )
  if (denied.length)
    sections.push('**Denied tool calls** (attempts to leave the sandbox or use blocked tools)', denied.join('\n'))

  return sections.join('\n\n') + '\n'
}
