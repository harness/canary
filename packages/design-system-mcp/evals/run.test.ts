import { ChildProcess, spawn } from 'node:child_process'
import { PassThrough } from 'node:stream'

import { afterEach, describe, expect, it, vi } from 'vitest'

import { parseOptions } from './options'
import { runProcess } from './run-process'

vi.mock('node:child_process', async importOriginal => {
  const actual = await importOriginal<typeof import('node:child_process')>()
  return { ...actual, spawn: vi.fn(actual.spawn) }
})

describe('eval options', () => {
  it('defaults to three runs of every task and supports a comma-separated subset', () => {
    expect(parseOptions([], [1, 2, 3])).toEqual({ tasks: [1, 2, 3], runs: 3, concurrency: 3, control: false })
    expect(parseOptions(['--tasks', '1, 3', '--runs', '2', '--concurrency', '1', '--control'], [1, 2, 3])).toEqual({
      tasks: [1, 3],
      runs: 2,
      concurrency: 1,
      control: true
    })
  })

  it.each([
    '--runs=0',
    '--runs=oops',
    '--runs=1.2',
    '--concurrency=-1',
    '--concurrency=0',
    '--concurrency=Infinity',
    '--tasks=',
    '--tasks=1,,2',
    '--tasks=1,0',
    '--tasks=1.5'
  ])('rejects %s', arg => {
    expect(() => parseOptions([arg], [1, 2])).toThrow(/positive integer/)
  })

  it('rejects unknown IDs even when another ID is valid', () => {
    expect(() => parseOptions(['--tasks', '1,9'], [1, 2])).toThrow('Unknown task ID 9')
  })

  it('does not start a new eval when the rescore directory is blank', () => {
    expect(() => parseOptions(['--rescore='], [1])).toThrow('--rescore')
  })
})

describe('eval subprocesses', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.clearAllMocks()
  })

  it('records a launch failure without interrupting another job or losing its output', async () => {
    const [missing, completed] = await Promise.all([
      runProcess('./missing-eval-executable', [], process.cwd()),
      runProcess(
        process.execPath,
        ['-e', 'console.log("out"); console.error("err"); process.exitCode = 2'],
        process.cwd()
      )
    ])
    expect(missing).toMatchObject({ exitCode: null, failure: expect.stringContaining('ENOENT') })
    expect(completed).toEqual({ exitCode: 2, stdout: 'out\n', stderr: 'err\n', failure: undefined })
  })

  it('reports synchronous spawn errors as a failed job', async () => {
    vi.mocked(spawn).mockImplementationOnce(() => {
      throw new Error('argument list too long')
    })
    await expect(runProcess('test', [], process.cwd())).resolves.toMatchObject({
      exitCode: null,
      failure: 'argument list too long'
    })
  })

  it('handles a launch error before either pipe exists and clears its timeout', async () => {
    vi.useFakeTimers()
    const child = new ChildProcess()
    vi.mocked(spawn).mockReturnValueOnce(child)
    const result = runProcess('test', [], process.cwd())
    child.emit('error', new Error('spawn test EMFILE'))
    child.emit('close', -1, null)
    await expect(result).resolves.toEqual({ exitCode: null, stdout: '', stderr: '', failure: 'spawn test EMFILE' })
    expect(vi.getTimerCount()).toBe(0)
  })

  it('escalates a timeout when the child ignores SIGTERM and keeps its partial output', async () => {
    vi.useFakeTimers()
    const child = Object.assign(new ChildProcess(), {
      stdout: new PassThrough(),
      stderr: new PassThrough(),
      kill: vi.fn()
    })
    vi.mocked(spawn).mockReturnValueOnce(child)
    const result = runProcess('test', [], process.cwd())
    child.stdout.write('partial')
    vi.advanceTimersToNextTimer()
    expect(child.kill).toHaveBeenNthCalledWith(1, 'SIGTERM')
    vi.advanceTimersToNextTimer()
    expect(child.kill).toHaveBeenNthCalledWith(2, 'SIGKILL')
    child.emit('close', null, 'SIGKILL')
    await expect(result).resolves.toMatchObject({
      exitCode: null,
      stdout: 'partial',
      failure: expect.stringContaining('timed out')
    })
    expect(vi.getTimerCount()).toBe(0)
  })
})
