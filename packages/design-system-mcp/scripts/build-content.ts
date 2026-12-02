import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { parseComponentDoc, type DesignSystemContent } from '../src/content'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const sourceDir = resolve(root, '../ui/agent')
const outFile = join(root, 'content/index.json')

function main(): void {
  const manifestPath = join(sourceDir, 'manifest.json')
  if (!existsSync(manifestPath)) {
    throw new Error(`Missing ${manifestPath}. The generated docs in packages/ui/agent must exist and be committed.`)
  }

  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as { package: string; version: string }
  const componentsDir = join(sourceDir, 'components')
  const components: DesignSystemContent['components'] = {}

  for (const file of readdirSync(componentsDir).filter(entry => entry.endsWith('.md'))) {
    const name = file.replace(/\.md$/, '')
    components[name] = parseComponentDoc(name, readFileSync(join(componentsDir, file), 'utf8'))
  }

  const content: DesignSystemContent = { package: manifest.package, version: manifest.version, components }
  mkdirSync(dirname(outFile), { recursive: true })
  writeFileSync(outFile, JSON.stringify(content))
  console.log(`Wrote ${Object.keys(components).length} components for ${content.package}@${content.version}`)
}

main()
