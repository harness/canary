import { ChildProcess, spawn, spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { PassThrough } from 'node:stream'

import { afterEach, describe, expect, it, vi } from 'vitest'

import { agentArgs, loadJobFailures, runJobs, saveJobFailures, type Job } from './jobs'
import { parseOptions } from './options'
import { runProcess } from './run-process'

vi.mock('node:child_process', async importOriginal => {
  const actual = await importOriginal<typeof import('node:child_process')>()
  return { ...actual, spawn: vi.fn(actual.spawn), spawnSync: vi.fn(() => ({ status: 0 })) }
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

describe('eval jobs', () => {
  const job: Job = { task: { id: 1, title: 'example', brief: 'write a page' }, arm: 'mcp', run: 1, dir: 'scratch' }

  it.each(['mcp', 'control'] as const)(
    'limits %s to file tools in the scratch job and its own MCP configuration',
    arm => {
      const args = agentArgs('root', { ...job, arm }, 'prompt')
      expect(args).toContain('--restricted')
      expect(args).toContain('--strict-mcp-config')
      expect(args[args.indexOf('--mcp-config') + 1]).toMatch(arm === 'mcp' ? /mcp\.json$/ : /mcp-none\.json$/)
      expect(args[args.indexOf('--permission-mode') + 1]).toBe('dontAsk')
      expect(args[args.indexOf('--tools') + 1]).toBe('Read,Write,Edit,Glob,Grep')
      expect(args.slice(args.indexOf('--allowedTools') + 1)).toEqual([
        'Read(./**)',
        'Edit(./*.tsx)',
        ...(arm === 'mcp' ? ['mcp__harness-design-system'] : [])
      ])
    }
  )

  it('retains unarchived failures across rescores and supports old results directories', () => {
    const dir = mkdtempSync(join(tmpdir(), 'eval-results-'))
    try {
      const failures = [{ name: 'mcp-task1-run2', message: 'mcp-task1-run2 (scratch): archive failed' }]
      expect(loadJobFailures(dir, [job])).toEqual([])
      saveJobFailures(dir, failures)
      expect(loadJobFailures(dir, [job])).toEqual(failures)
      expect(loadJobFailures(dir, [job, { ...job, run: 2 }])).toEqual([])
      writeFileSync(join(dir, 'job-failures.json'), '[1]')
      expect(() => loadJobFailures(dir, [job])).toThrow(/Invalid job failures/)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  it.each([1, 2])('continues after a job throws with %i workers', async concurrency => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      const jobs = [1, 2, 3].map(run => ({ ...job, run }))
      const batch = await runJobs(jobs, concurrency, async item => {
        if (item.run === 2) throw new Error('archive failed')
        return item.run
      })
      expect(batch.completed.sort()).toEqual([1, 3])
      expect(batch.failures).toEqual([{ name: 'mcp-task1-run2', message: 'mcp-task1-run2 (scratch): archive failed' }])
    } finally {
      log.mockRestore()
    }
  })
})

describe('eval subprocesses', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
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

  it.each([
    ['clean exit', 0, 'exit 0'],
    ['nonzero exit', 17, 'exit 17'],
    ['signal', null, 'terminated by SIGTERM'],
    ['error', null, 'failed during shutdown'],
    ['open pipes', 23, 'exit 23'],
    ['ignores SIGTERM', null, '']
  ] as const)('finishes timeout cleanup once and preserves the outcome for %s', async (outcome, exitCode, detail) => {
    vi.useFakeTimers()
    const signal = vi.spyOn(process, 'kill').mockReturnValue(true)
    const child = Object.assign(new ChildProcess(), {
      pid: 12345,
      unref: vi.fn(),
      stdout: new PassThrough(),
      stderr: new PassThrough(),
      kill: vi.fn()
    })
    vi.mocked(spawn).mockReturnValueOnce(child)
    const result = runProcess('test', [], process.cwd())
    child.stdout.write('partial')
    vi.advanceTimersToNextTimer()
    expect(vi.getTimerCount()).toBe(1)
    if (outcome === 'clean exit' || outcome === 'nonzero exit') child.emit('close', exitCode, null)
    if (outcome === 'signal') child.emit('close', null, 'SIGTERM')
    if (outcome === 'error') child.emit('error', new Error('failed during shutdown'))
    if (outcome === 'open pipes') Object.assign(child, { exitCode })
    if (outcome === 'ignores SIGTERM' || outcome === 'open pipes') vi.advanceTimersToNextTimer()

    expect(vi.getTimerCount()).toBe(0)
    child.emit('close', null, 'SIGKILL')
    vi.runAllTimers()
    expect(child.unref).toHaveBeenCalledOnce()
    if (process.platform === 'win32') {
      expect(spawnSync).toHaveBeenCalledTimes(2)
      expect(spawnSync).toHaveBeenCalledWith('taskkill', ['/PID', '12345', '/T', '/F'], expect.anything())
    } else {
      expect(spawn).toHaveBeenCalledWith('test', [], expect.objectContaining({ detached: true }))
      expect(signal).toHaveBeenCalledTimes(2)
      expect(signal).toHaveBeenNthCalledWith(1, -12345, 'SIGTERM')
      expect(signal).toHaveBeenNthCalledWith(2, -12345, 'SIGKILL')
    }
    await expect(result).resolves.toMatchObject({
      exitCode,
      stdout: 'partial',
      failure: detail ? `timed out after 900s (${detail})` : 'timed out after 900s'
    })
    expect(vi.getTimerCount()).toBe(0)
  })
})
