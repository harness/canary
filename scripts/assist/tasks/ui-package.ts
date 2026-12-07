import path from 'node:path'

import { ROOT, runStep, runSteps } from '../runner'
import type { Task } from '../types'
import { green, say } from '../ui'

const UI_DIR = path.join(ROOT, 'packages/ui')

const buildUi = () => runStep('Building the UI package (this can take a few minutes)', 'pnpm', ['build'], UI_DIR)

export const uiPackageTasks: Task[] = [
  {
    id: 'build:ui',
    label: 'Build the UI package',
    category: 'UI package',
    description: 'Build @harnessio/ui so other apps can use your latest changes.',
    run: () => buildUi().then(() => {})
  },
  {
    id: 'publish:yalc',
    label: 'Publish the UI package locally (yalc)',
    category: 'UI package',
    description: 'Build @harnessio/ui and publish it to your local yalc store for testing in other apps.',
    run: async () => {
      await buildUi()
      await runSteps([{ label: 'Publishing to yalc', cmd: 'yalc', args: ['publish'], cwd: UI_DIR }])
      say()
      say(green('Published. Other apps can now pick it up with "yalc add @harnessio/ui".'))
    }
  }
]
