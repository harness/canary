import { spawn, spawnSync, type ChildProcess } from 'node:child_process'

const TIMEOUT_MS = 15 * 60 * 1000
const KILL_GRACE_MS = 5_000
const active = new Set<ChildProcess>()

export interface ProcessResult {
  stdout: string
  stderr: string
  exitCode: number | null
  failure?: string
}

function stopTree(child: ChildProcess, signal: 'SIGTERM' | 'SIGKILL'): void {
  const pid = child.pid
  if (!pid || pid <= 1) return
  if (process.platform === 'win32') {
    const args = ['/PID', String(pid), '/T']
    if (signal === 'SIGKILL') args.push('/F')
    const result = spawnSync('taskkill', args, { stdio: 'ignore', windowsHide: true, timeout: KILL_GRACE_MS })
    if (result.status !== 0 && signal === 'SIGKILL') child.kill(signal)
    return
  }
  try {
    process.kill(-pid, signal)
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ESRCH') child.kill(signal)
  }
}

export function stopRunningJobs(): void {
  for (const child of active) stopTree(child, 'SIGKILL')
}

export async function runProcess(command: string, args: string[], cwd: string): Promise<ProcessResult> {
  let child: ChildProcess
  try {
    child = spawn(command, args, { cwd, detached: process.platform !== 'win32', stdio: ['ignore', 'pipe', 'pipe'] })
  } catch (error) {
    return { stdout: '', stderr: '', exitCode: null, failure: error instanceof Error ? error.message : String(error) }
  }

  return new Promise(resolve => {
    active.add(child)
    let stdout = ''
    let stderr = ''
    let graceTimer: NodeJS.Timeout | undefined
    const timer = setTimeout(() => {
      // A descendant can hold the pipes open after the leader has already exited.
      graceTimer = setTimeout(() => onClose(child.exitCode, child.signalCode), KILL_GRACE_MS)
      stopTree(child, 'SIGTERM')
    }, TIMEOUT_MS)

    function finish(exitCode: number | null, failure?: string): void {
      if (!active.delete(child)) return
      clearTimeout(timer)
      if (graceTimer) {
        clearTimeout(graceTimer)
        // A prompt exit can leave descendants running. Stop them now, before the group ID can be reused.
        stopTree(child, 'SIGKILL')
        child.stdout?.destroy()
        child.stderr?.destroy()
        child.unref()
        const timeout = `timed out after ${TIMEOUT_MS / 1000}s`
        const detail = failure ?? (exitCode !== null ? `exit ${exitCode}` : undefined)
        resolve({ stdout, stderr, exitCode, failure: detail ? `${timeout} (${detail})` : timeout })
        return
      }
      resolve({ stdout, stderr, exitCode, failure })
    }

    function onClose(code: number | null, signal: NodeJS.Signals | null): void {
      finish(code, signal ? `terminated by ${signal}` : undefined)
    }

    child.once('close', onClose)
    child.on('error', error => finish(null, error.message))
    // The OS can reject a launch before it creates the requested pipes.
    child.stdout?.setEncoding('utf8').on('data', chunk => (stdout += chunk))
    child.stderr?.setEncoding('utf8').on('data', chunk => (stderr += chunk))
  })
}
