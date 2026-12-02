import { spawn } from 'node:child_process'
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  statSync,
  writeFileSync
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

import type { DesignSystemContent } from '../src/content'
import { analyzeRun, parseTranscript, renderSummary, type RunAnalysis } from './analyze'

const evalsDir = dirname(fileURLToPath(import.meta.url))
const packageDir = resolve(evalsDir, '..')
const repoRoot = resolve(packageDir, '../..')
const uiDir = join(repoRoot, 'packages/ui')
const uiModules = join(uiDir, 'node_modules')
const tscBin = join(packageDir, 'node_modules/.bin/tsc')
const serverCli = join(packageDir, 'dist/cli.js')

const MCP_SENTENCE = 'Use the harness-design-system MCP for every component and design decision.'
const CONTROL_SENTENCE = "Use the installed package's type declarations to choose components and props."
const AGENT_TOOLS = ['mcp__harness-design-system', 'Read', 'Write', 'Edit', 'Glob', 'Grep']
const RUN_TIMEOUT_MS = 15 * 60 * 1000

interface Task {
  id: number
  title: string
  brief: string
}

interface Job {
  task: Task
  run: number
  arm: 'mcp' | 'control'
  dir: string
}

function loadTasks(): { wrapper: string; tasks: Task[] } {
  const markdown = readFileSync(join(evalsDir, 'tasks.md'), 'utf8')
  const wrapper = /\*\*Shared prompt wrapper\*\*[^\n]*\n\n> (.+)/.exec(markdown)?.[1]
  if (!wrapper?.includes(MCP_SENTENCE)) throw new Error('tasks.md: shared prompt wrapper not found or changed')
  const tasks = [...markdown.matchAll(/^## (\d+)\. (.+)\n\n\*\*Brief\.\*\* "(.+)"$/gm)].map(match => ({
    id: Number(match[1]),
    title: match[2],
    brief: match[3]
  }))
  if (tasks.length === 0) throw new Error('tasks.md: no tasks found')
  return { wrapper, tasks }
}

function buildPrompt(wrapper: string, job: Job): string {
  const base = job.arm === 'mcp' ? wrapper : wrapper.replace(MCP_SENTENCE, CONTROL_SENTENCE)
  return `${base.replace('<TaskName>', `Task${job.task.id}`)}\n\n${job.task.brief}`
}

function findPackage(name: string): string {
  const reactTypesStore = resolve(realpathSync(join(uiModules, '@types/react')), '../..')
  const found = [uiModules, reactTypesStore].map(dir => join(dir, name)).find(dir => existsSync(dir))
  if (!found) throw new Error(`Cannot find ${name} under packages/ui/node_modules`)
  return found
}

function copyPackage(name: string, into: string): void {
  cpSync(findPackage(name), join(into, name), { recursive: true, dereference: true })
}

function buildTemplate(root: string): string {
  const template = join(root, 'template')
  const modules = join(template, 'node_modules')
  const ui = join(modules, '@harnessio/ui')
  mkdirSync(ui, { recursive: true })
  cpSync(join(uiDir, 'package.json'), join(ui, 'package.json'))
  cpSync(join(uiDir, 'dist'), join(ui, 'dist'), {
    recursive: true,
    filter: source => source.endsWith('.d.ts') || statSync(source).isDirectory()
  })
  for (const name of [
    'react-hook-form',
    'zod',
    '@hookform/resolvers',
    '@types/react',
    '@types/prop-types',
    '@types/scheduler',
    'csstype'
  ]) {
    copyPackage(name, modules)
  }
  const version = (name: string): string =>
    JSON.parse(readFileSync(join(modules, name, 'package.json'), 'utf8')).version
  writeFileSync(
    join(template, 'package.json'),
    JSON.stringify(
      {
        name: 'eval-app',
        private: true,
        dependencies: {
          '@harnessio/ui': version('@harnessio/ui'),
          react: '^17.0.2',
          'react-hook-form': version('react-hook-form'),
          '@hookform/resolvers': version('@hookform/resolvers'),
          zod: version('zod')
        },
        devDependencies: { '@types/react': version('@types/react') }
      },
      null,
      2
    )
  )
  writeFileSync(
    join(root, 'mcp.json'),
    JSON.stringify({ mcpServers: { 'harness-design-system': { type: 'stdio', command: 'node', args: [serverCli] } } })
  )
  writeFileSync(join(root, 'mcp-none.json'), JSON.stringify({ mcpServers: {} }))
  writeFileSync(
    join(root, 'settings.json'),
    JSON.stringify({
      permissions: {
        deny: ['Read', 'Grep', 'Glob', 'Edit', 'Write'].map(tool => `${tool}(/${repoRoot}/**)`)
      }
    })
  )
  return template
}

function prepareJob(template: string, job: Job): void {
  mkdirSync(job.dir, { recursive: true })
  cpSync(join(template, 'node_modules'), join(job.dir, 'node_modules'), { recursive: true })
  cpSync(join(template, 'package.json'), join(job.dir, 'package.json'))
}

function runAgent(root: string, job: Job, prompt: string, model?: string): Promise<void> {
  const args = [
    '-p',
    prompt,
    '--output-format',
    'stream-json',
    '--verbose',
    '--mcp-config',
    join(root, job.arm === 'mcp' ? 'mcp.json' : 'mcp-none.json'),
    '--strict-mcp-config',
    '--setting-sources',
    'project',
    '--settings',
    join(root, 'settings.json'),
    '--disable-slash-commands',
    '--no-session-persistence',
    '--permission-mode',
    'dontAsk',
    '--allowedTools',
    ...(job.arm === 'mcp' ? AGENT_TOOLS : AGENT_TOOLS.slice(1)),
    ...(model ? ['--model', model] : [])
  ]
  return new Promise(done => {
    const child = spawn('claude', args, { cwd: job.dir, stdio: ['ignore', 'pipe', 'pipe'] })
    const chunks: Buffer[] = []
    const errors: Buffer[] = []
    child.stdout.on('data', chunk => chunks.push(chunk))
    child.stderr.on('data', chunk => errors.push(chunk))
    const timer = setTimeout(() => child.kill('SIGTERM'), RUN_TIMEOUT_MS)
    child.on('close', code => {
      clearTimeout(timer)
      writeFileSync(join(job.dir, 'transcript.jsonl'), Buffer.concat(chunks))
      writeFileSync(join(job.dir, 'agent-stderr.txt'), `exit ${code}\n${Buffer.concat(errors)}`)
      done()
    })
  })
}

function typecheck(dir: string, files: string[]): Promise<string> {
  writeFileSync(
    join(dir, 'tsconfig.grade.json'),
    JSON.stringify({
      compilerOptions: {
        strict: true,
        noEmit: true,
        jsx: 'react-jsx',
        module: 'esnext',
        moduleResolution: 'bundler',
        target: 'es2020',
        skipLibCheck: true,
        esModuleInterop: true,
        baseUrl: '.',
        types: [],
        paths: {
          react: [`${uiModules}/@types/react/index.d.ts`],
          'react/jsx-runtime': [`${uiModules}/@types/react/jsx-runtime.d.ts`],
          '@harnessio/ui/*': ['./node_modules/@harnessio/ui/dist/*', `${uiDir}/dist/*`],
          '*': ['./node_modules/*', `${uiModules}/*`, `${uiModules}/@types/*`]
        }
      },
      files
    })
  )
  return new Promise(done => {
    const child = spawn(tscBin, ['-p', 'tsconfig.grade.json'], { cwd: dir })
    let output = ''
    child.stdout.on('data', chunk => (output += chunk))
    child.stderr.on('data', chunk => (output += chunk))
    child.on('close', () => done(output))
  })
}

async function grade(job: Job, content: DesignSystemContent): Promise<RunAnalysis> {
  const outputs = readdirSync(job.dir).filter(file => file.endsWith('.tsx'))
  const outputFile = outputs.find(file => file === `Task${job.task.id}.tsx`) ?? outputs[0]
  const tscOutput = outputFile ? await typecheck(job.dir, [outputFile]) : ''
  writeFileSync(join(job.dir, 'tsc.txt'), tscOutput)
  const transcriptPath = join(job.dir, 'transcript.jsonl')
  const analysis = analyzeRun({
    task: job.task.id,
    run: job.run,
    arm: job.arm,
    transcript: existsSync(transcriptPath) ? parseTranscript(transcriptPath) : { calls: [], finalText: '' },
    source: outputFile ? readFileSync(join(job.dir, outputFile), 'utf8') : undefined,
    outputFile,
    tscOutput,
    content
  })
  writeFileSync(join(job.dir, 'analysis.json'), JSON.stringify(analysis, null, 2))
  return analysis
}

async function pool<T>(items: T[], size: number, work: (item: T) => Promise<void>): Promise<void> {
  const queue = [...items]
  const workers = Array.from({ length: Math.min(size, queue.length) }, async () => {
    for (let item = queue.shift(); item !== undefined; item = queue.shift()) await work(item)
  })
  await Promise.all(workers)
}

function parseList(value: string | undefined, all: number[]): number[] {
  if (!value) return all
  return value.split(',').map(part => Number(part.trim()))
}

function loadContent(): DesignSystemContent {
  const path = join(packageDir, 'content/index.json')
  if (!existsSync(path) || !existsSync(serverCli)) throw new Error('Build the MCP first: pnpm build')
  return JSON.parse(readFileSync(path, 'utf8'))
}

function jobsIn(resultsDir: string, tasks: Task[]): Job[] {
  return readdirSync(join(resultsDir, 'runs')).flatMap(name => {
    const match = /^(mcp|control)-task(\d+)-run(\d+)$/.exec(name)
    const task = match && tasks.find(item => item.id === Number(match[2]))
    if (!match || !task) return []
    return [{ arm: match[1] as Job['arm'], task, run: Number(match[3]), dir: join(resultsDir, 'runs', name) }]
  })
}

async function main(): Promise<void> {
  const { values } = parseArgs({
    options: {
      tasks: { type: 'string' },
      runs: { type: 'string', default: '3' },
      concurrency: { type: 'string', default: '3' },
      model: { type: 'string' },
      control: { type: 'boolean', default: false },
      rescore: { type: 'string' }
    }
  })
  const content = loadContent()
  const { wrapper, tasks } = loadTasks()

  if (values.rescore) {
    const resultsDir = resolve(values.rescore)
    const analyses: RunAnalysis[] = []
    for (const job of jobsIn(resultsDir, tasks)) analyses.push(await grade(job, content))
    writeFileSync(join(resultsDir, 'summary.md'), renderSummary(analyses, content))
    console.log(`Rescored ${analyses.length} runs: ${join(resultsDir, 'summary.md')}`)
    return
  }

  const taskIds = parseList(
    values.tasks,
    tasks.map(task => task.id)
  )
  const selected = tasks.filter(task => taskIds.includes(task.id))
  const runCount = Number(values.runs)
  const arms: Job['arm'][] = values.control ? ['mcp', 'control'] : ['mcp']

  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  const resultsDir = join(evalsDir, 'results', stamp)
  const sandboxRoot = join(tmpdir(), `ds-mcp-evals-${stamp}`)
  mkdirSync(resultsDir, { recursive: true })
  const template = buildTemplate(sandboxRoot)

  const jobs: Job[] = arms.flatMap(arm =>
    selected.flatMap(task =>
      Array.from({ length: runCount }, (_, index) => ({
        arm,
        task,
        run: index + 1,
        dir: join(sandboxRoot, 'runs', `${arm}-task${task.id}-run${index + 1}`)
      }))
    )
  )
  console.log(`${jobs.length} runs, ${values.concurrency} at a time. Sandbox: ${sandboxRoot}`)

  const analyses: RunAnalysis[] = []
  await pool(jobs, Number(values.concurrency), async job => {
    prepareJob(template, job)
    writeFileSync(join(job.dir, 'prompt.txt'), buildPrompt(wrapper, job))
    await runAgent(sandboxRoot, job, buildPrompt(wrapper, job), values.model)
    const analysis = await grade(job, content)
    analyses.push(analysis)
    const name = `${job.arm}-task${job.task.id}-run${job.run}`
    cpSync(job.dir, join(resultsDir, 'runs', name), {
      recursive: true,
      filter: source => !source.endsWith('node_modules')
    })
    console.log(`done ${name}: ${analysis.tscErrors.length} type errors, ${analysis.ruleBreaks.length} rule breaks`)
  })

  writeFileSync(join(resultsDir, 'summary.md'), renderSummary(analyses, content))
  console.log(`Summary: ${join(resultsDir, 'summary.md')}`)
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
