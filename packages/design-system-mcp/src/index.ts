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

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

export function parseContent(source: string, path = 'content/index.json'): DesignSystemContent {
  let parsed: unknown
  try {
    parsed = JSON.parse(source)
  } catch (error) {
    throw new Error(`Invalid ${path}: ${(error as Error).message}. Rebuild the package with pnpm build.`)
  }
  if (
    !isRecord(parsed) ||
    typeof parsed.package !== 'string' ||
    typeof parsed.version !== 'string' ||
    !isRecord(parsed.components) ||
    !isRecord(parsed.guidelines)
  ) {
    throw new Error(
      `Invalid ${path}: expected package, version, components and guidelines. Rebuild the package with pnpm build.`
    )
  }
  return parsed as unknown as DesignSystemContent
}

export function loadContent(): DesignSystemContent {
  const path = fileURLToPath(new URL('../content/index.json', import.meta.url))
  return parseContent(readFileSync(path, 'utf8'), path)
}
