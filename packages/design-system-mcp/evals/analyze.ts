import { readFileSync } from 'node:fs'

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
  endLine: number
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
  line: number
  code: string
  message: string
  component?: string
}

export interface RunAnalysis {
  task: number
  run: number
  arm: 'mcp' | 'control'
  outputFile?: string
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

export function parseTranscript(path: string): Transcript {
  const lines = readFileSync(path, 'utf8').split('\n').filter(Boolean)
  const calls = new Map<string, ToolCall>()
  const order: string[] = []
  let finalText = ''
  let turns: number | undefined
  let costUsd: number | undefined
  let durationMs: number | undefined

  for (const line of lines) {
    let event: any
    try {
      event = JSON.parse(line)
    } catch {
      continue
    }
    if (event.type === 'result') {
      finalText = typeof event.result === 'string' ? event.result : ''
      turns = event.num_turns
      costUsd = event.total_cost_usd
      durationMs = event.duration_ms
      continue
    }
    const blocks: any[] = Array.isArray(event.message?.content) ? event.message.content : []
    for (const block of blocks) {
      if (block.type === 'tool_use') {
        calls.set(block.id, { name: block.name, input: block.input ?? {}, result: '', isError: false })
        order.push(block.id)
      }
      if (block.type === 'tool_result' && calls.has(block.tool_use_id)) {
        const call = calls.get(block.tool_use_id)!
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
  const tags: JsxTag[] = []
  const opener = /<([A-Z][A-Za-z0-9]*)(?:\.([A-Z][A-Za-z0-9]*))?(?=[\s/>])/g
  let match: RegExpExecArray | null
  while ((match = opener.exec(source))) {
    const { props, end } = readAttributes(source, opener.lastIndex)
    tags.push({
      component: match[1],
      member: match[2],
      props,
      startLine: lineAt(source, match.index),
      endLine: lineAt(source, end)
    })
  }
  return tags
}

function readAttributes(source: string, from: number): { props: string[]; end: number } {
  const props: string[] = []
  let i = from
  while (i < source.length) {
    const char = source[i]
    if (/\s/.test(char)) {
      i++
      continue
    }
    if (char === '>' || source.startsWith('/>', i)) return { props, end: i }
    if (char === '{') {
      i = skipBalanced(source, i)
      continue
    }
    const name = /^[A-Za-z_][\w:-]*/.exec(source.slice(i))
    if (!name) return { props, end: i }
    props.push(name[0])
    i += name[0].length
    if (source[i] !== '=') continue
    i++
    if (source[i] === '"' || source[i] === "'") i = source.indexOf(source[i], i + 1) + 1
    else if (source[i] === '{') i = skipBalanced(source, i)
  }
  return { props, end: i }
}

function skipBalanced(source: string, from: number): number {
  let depth = 0
  for (let i = from; i < source.length; i++) {
    const char = source[i]
    if (char === '"' || char === "'" || char === '`') {
      i = source.indexOf(char, i + 1)
      if (i === -1) return source.length
      continue
    }
    if (char === '{') depth++
    if (char === '}') depth--
    if (depth === 0) return i + 1
  }
  return source.length
}

const lineAt = (source: string, index: number): number => source.slice(0, index).split('\n').length

export function parseTscOutput(output: string): TypeError[] {
  const errors: TypeError[] = []
  for (const line of output.split('\n')) {
    const match = /\((\d+),\d+\): error (TS\d+): (.*)$/.exec(line)
    if (match) errors.push({ line: Number(match[1]), code: match[2], message: match[3] })
  }
  return errors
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

const inExample = (text: string, tag: JsxTag, prop: string): boolean => {
  const name = tag.member ? `${tag.component}\\.${tag.member}` : `${tag.component}(?![.\\w])`
  return new RegExp(`<${name}[^>]*\\b${prop.replace(/[-:]/g, '\\$&')}=`).test(text)
}

export function analyzeRun(options: {
  task: number
  run: number
  arm: 'mcp' | 'control'
  transcript: Transcript
  source?: string
  outputFile?: string
  tscOutput: string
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
  const allMcpText = mcpCalls.map(call => call.result).join('\n')

  const tags = scanJsx(source).filter(tag => content.components[tag.component])
  const tscErrors = parseTscOutput(options.tscOutput).map(error => ({
    ...error,
    component: tags.find(tag => error.line >= tag.startLine && error.line <= tag.endLine)?.component
  }))

  const seen = new Set<string>()
  const props: PropUse[] = []
  for (const tag of tags) {
    for (const prop of tag.props) {
      const key = `${tag.component}.${tag.member ?? ''}.${prop}`
      if (IGNORED_PROPS.has(prop) || prop.startsWith('data-') || seen.has(key)) continue
      seen.add(key)
      const readText = fetched.get(tag.component) ?? ''
      const status: PropStatus =
        mentionsProp(readText, prop) || inExample(allMcpText, tag, prop)
          ? 'read'
          : mentionsProp(fullDoc(content, tag.component), prop)
            ? 'unread'
            : 'undocumented'
      const typeError = tscErrors.some(
        error => error.line >= tag.startLine && error.line <= tag.endLine && error.message.includes(`'${prop}'`)
      )
      props.push({ component: tag.component, member: tag.member, prop, status, typeError })
    }
  }

  const components = [...new Set(tags.map(tag => tag.component))]
  const dtsLookups = transcript.calls
    .filter(call => ['Read', 'Grep', 'Glob'].includes(call.name))
    .map(call => {
      const target = String(call.input.file_path ?? call.input.path ?? '') + ' ' + String(call.input.pattern ?? '')
      return { tool: call.name, target: target.trim(), component: components.find(name => target.includes(name)) }
    })
    .filter(lookup => lookup.target.includes('node_modules') || lookup.target.includes('.d.ts'))

  return {
    task: options.task,
    run: options.run,
    arm: options.arm,
    outputFile: options.outputFile,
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
    reportMentions: Object.keys(content.components).filter(name =>
      new RegExp(`\\b${name}\\b`).test(transcript.finalText)
    ),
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

export function renderSummary(runs: RunAnalysis[], content: DesignSystemContent): string {
  const sorted = [...runs].sort((a, b) => a.arm.localeCompare(b.arm) || a.task - b.task || a.run - b.run)
  const runRows = sorted.map(run => [
    run.arm,
    run.task,
    run.run,
    run.outputFile ? 'yes' : 'no',
    run.tscErrors.length,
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

  for (const arm of ['mcp', 'control'] as const) {
    const armRuns = runs.filter(run => run.arm === arm)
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
        p.typeError ? 'yes' : 'no'
      ])
  )
  if (notRead.length) {
    sections.push(
      '**Props the agent used without reading them in the MCP**',
      '`unread`: in the MCP docs, but the agent never fetched them. `undocumented`: not in the MCP docs at all; with no type error this is a real prop the docs are missing.',
      table(['Arm', 'Task', 'Run', 'Component', 'Prop', 'Status', 'Type error'], notRead)
    )
  }

  const errors = runs.flatMap(run =>
    run.tscErrors.map(error => [
      run.arm,
      run.task,
      run.run,
      error.line,
      error.code,
      error.component ?? '-',
      error.message.replace(/\|/g, '\\|')
    ])
  )
  if (errors.length)
    sections.push('**Type errors**', table(['Arm', 'Task', 'Run', 'Line', 'Code', 'Component', 'Message'], errors))

  const denied = runs.flatMap(run =>
    run.deniedCalls.map(call => `- ${run.arm} task ${run.task} run ${run.run}: ${call}`)
  )
  if (denied.length)
    sections.push('**Denied tool calls** (attempts to leave the sandbox or use blocked tools)', denied.join('\n'))

  return sections.join('\n\n') + '\n'
}
