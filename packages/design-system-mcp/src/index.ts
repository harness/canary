import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import type { DesignSystemContent } from './content'

export { createServer, SERVER_NAME } from './server'
export type {
  ComponentDoc,
  ComponentSection,
  Confidence,
  DesignSystemContent,
  GuidelineDoc,
  GuidelineKind
} from './content'

export function loadContent(): DesignSystemContent {
  const path = fileURLToPath(new URL('../content/index.json', import.meta.url))
  return JSON.parse(readFileSync(path, 'utf8')) as DesignSystemContent
}
