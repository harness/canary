import { parseArgs } from 'node:util'

interface EvalOptions {
  tasks: number[]
  runs: number
  concurrency: number
  model?: string
  control: boolean
  rescore?: string
}

function positiveInteger(value: string, flag: string): number {
  const parsed = Number(value)
  if (!/^\d+$/.test(value.trim()) || !Number.isSafeInteger(parsed) || parsed < 1) {
    throw new Error(`${flag} requires a positive integer, received "${value}"`)
  }
  return parsed
}

function parseList(value: string | undefined, all: number[]): number[] {
  if (value === undefined) return all
  return value.split(',').map(part => {
    const id = positiveInteger(part, '--tasks')
    if (!all.includes(id)) throw new Error(`Unknown task ID ${id}. Available tasks: ${all.join(', ')}`)
    return id
  })
}

export function parseOptions(args: string[], availableTasks: number[]): EvalOptions {
  const { values } = parseArgs({
    args,
    options: {
      tasks: { type: 'string' },
      runs: { type: 'string', default: '3' },
      concurrency: { type: 'string', default: '3' },
      model: { type: 'string' },
      control: { type: 'boolean', default: false },
      rescore: { type: 'string' }
    }
  })
  if (values.rescore !== undefined && !values.rescore.trim()) throw new Error('--rescore requires a results directory')
  return {
    ...values,
    tasks: parseList(values.tasks, availableTasks),
    runs: positiveInteger(values.runs, '--runs'),
    concurrency: positiveInteger(values.concurrency, '--concurrency')
  }
}
