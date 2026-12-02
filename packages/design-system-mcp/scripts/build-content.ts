import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { componentDocFromRecord, type CatalogComponentRecord } from '../src/catalog'
import type { DesignSystemContent } from '../src/content'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const uiRoot = resolve(root, '../ui')
const outFile = join(root, 'content/index.json')

function main(): void {
  execFileSync(process.execPath, [join(uiRoot, 'scripts/compile-agent-catalog.mjs'), '--write'], {
    cwd: uiRoot,
    stdio: 'inherit'
  })

  const ui = JSON.parse(readFileSync(join(uiRoot, 'package.json'), 'utf8')) as { name: string; version: string }
  const catalog = JSON.parse(readFileSync(join(uiRoot, 'catalog/generated/agent/components.json'), 'utf8')) as {
    records: CatalogComponentRecord[]
  }

  const components: DesignSystemContent['components'] = {}
  for (const record of catalog.records) {
    components[record.exportName] = componentDocFromRecord(record)
  }

  const content: DesignSystemContent = { package: ui.name, version: ui.version, components }
  mkdirSync(dirname(outFile), { recursive: true })
  writeFileSync(outFile, JSON.stringify(content))
  console.log(`Wrote ${catalog.records.length} components for ${content.package}@${content.version}`)
}

main()
