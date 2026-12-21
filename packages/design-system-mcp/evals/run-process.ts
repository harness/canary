import { spawn } from 'node:child_process'

const TIMEOUT_MS = 15 * 60 * 1000
const KILL_GRACE_MS = 5_000

export interface ProcessResult {
  stdout: string
  stderr: string
  exitCode: number | null
  failure?: string
}

export async function runProcess(command: string, args: string[], cwd: string): Promise<ProcessResult> {
  let child
  try {
    child = spawn(command, args, { cwd, stdio: ['ignore', 'pipe', 'pipe'] })
  } catch (error) {
    return { stdout: '', stderr: '', exitCode: null, failure: error instanceof Error ? error.message : String(error) }
  }

  return new Promise(resolve => {
    let stdout = ''
    let stderr = ''

    let killTimer: NodeJS.Timeout | undefined
    const timer = setTimeout(() => {
      killTimer = setTimeout(() => {
        child.kill('SIGKILL')
        // A grandchild holding either pipe open can prevent the close event.
        child.stdout?.destroy()
        child.stderr?.destroy()
      }, KILL_GRACE_MS)
      child.kill('SIGTERM')
    }, TIMEOUT_MS)

    function finish(exitCode: number | null, failure?: string): void {
      clearTimeout(timer)
      clearTimeout(killTimer)
      resolve({ stdout, stderr, exitCode, failure: killTimer ? `timed out after ${TIMEOUT_MS / 1000}s` : failure })
    }

    const onClose = (code: number | null, signal: NodeJS.Signals | null): void =>
      finish(code, signal ? `terminated by ${signal}` : undefined)
    child.once('close', onClose)
    child.once('error', error => {
      child.off('close', onClose)
      finish(null, error.message)
    })
    // The OS can reject a launch before it creates the requested pipes.
    child.stdout?.setEncoding('utf8').on('data', chunk => (stdout += chunk))
    child.stderr?.setEncoding('utf8').on('data', chunk => (stderr += chunk))
  })
}
