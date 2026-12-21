import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

export interface Task {
  id: number
  title: string
  brief: string
}

export interface Job {
  task: Task
  run: number
  arm: 'mcp' | 'control'
  dir: string
}

export function agentArgs(root: string, job: Job, prompt: string, model?: string): string[] {
  return [
    '-p',
    prompt,
    '--output-format',
    'stream-json',
    '--verbose',
    '--mcp-config',
    join(root, job.arm === 'mcp' ? 'mcp.json' : 'mcp-none.json'),
    '--strict-mcp-config',
    '--restricted',
    '--settings',
    join(root, 'settings.json'),
    '--disable-slash-commands',
    '--no-session-persistence',
    '--permission-mode',
    'dontAsk',
    '--tools',
    'Read,Write,Edit,Glob,Grep',
    // Read also covers Glob/Grep. Edit covers Write. Each job starts in its own directory.
    '--allowedTools',
    'Read(./**)',
    'Edit(./*.tsx)',
    ...(job.arm === 'mcp' ? ['mcp__harness-design-system'] : []),
    ...(model ? ['--model', model] : [])
  ]
}

interface JobFailure {
  name: string
  message: string
}

export interface JobBatch<T> {
  completed: T[]
  failures: JobFailure[]
}

export const jobName = (job: Job): string => `${job.arm}-task${job.task.id}-run${job.run}`

const FAILURE_LOG = 'job-failures.json'

// Only complete jobs have an archive. Keep the failures of the other jobs across rescores.
export function saveJobFailures(dir: string, failures: JobFailure[]): void {
  if (failures.length) writeFileSync(join(dir, FAILURE_LOG), JSON.stringify(failures, null, 2))
}

export function loadJobFailures(dir: string, archived: Job[]): JobFailure[] {
  const file = join(dir, FAILURE_LOG)
  if (!existsSync(file)) return []
  const failures: unknown = JSON.parse(readFileSync(file, 'utf8'))
  if (
    !Array.isArray(failures) ||
    !failures.every(entry => typeof entry?.name === 'string' && typeof entry?.message === 'string')
  ) {
    throw new Error(`Invalid job failures in ${file}`)
  }
  const restored = new Set(archived.map(jobName))
  return failures.filter(entry => !restored.has(entry.name))
}

export async function runJobs<T>(
  jobs: Job[],
  concurrency: number,
  work: (job: Job) => Promise<T>
): Promise<JobBatch<T>> {
  const queue = [...jobs]
  const completed: T[] = []
  const failures: JobFailure[] = []
  const workers = Array.from({ length: Math.min(concurrency, queue.length) }, async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      try {
        completed.push(await work(job))
      } catch (error) {
        const name = jobName(job)
        const message = `${name} (${job.dir}): ${error instanceof Error ? error.message : String(error)}`
        failures.push({ name, message })
        console.error(message)
      }
    }
  })
  await Promise.all(workers)
  return { completed, failures }
}
