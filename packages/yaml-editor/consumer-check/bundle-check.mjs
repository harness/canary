import { resolve } from 'node:path'
import { gzipSync } from 'node:zlib'

import { build } from 'vite'

let bundle
await build({
  root: process.cwd(),
  configFile: false,
  logLevel: 'silent',
  resolve: {
    alias: {
      '@harnessio/yaml-editor/utils': resolve(process.cwd(), 'dist/utils.js'),
      '@harnessio/yaml-editor/context': resolve(process.cwd(), 'dist/context.js')
    }
  },
  plugins: [
    {
      name: 'yaml-utils-consumer-entry',
      resolveId(id) {
        if (id === '/yaml-utils-consumer.js') return id
      },
      load(id) {
        if (id === '/yaml-utils-consumer.js') {
          return `import { YamlEditorContextProvider, useYamlEditorContext } from '@harnessio/yaml-editor/context'
import { parseYamlSafe, SelectorType } from '@harnessio/yaml-editor/utils'
console.log(parseYamlSafe('name: example'), SelectorType.ContainsPath, YamlEditorContextProvider, useYamlEditorContext)`
        }
      }
    },
    {
      name: 'capture-yaml-utils-consumer-bundle',
      generateBundle(_options, output) {
        bundle = output
      }
    }
  ],
  build: {
    write: false,
    sourcemap: false,
    rollupOptions: { input: '/yaml-utils-consumer.js' }
  }
})

const chunks = Object.values(bundle).filter(output => output.type === 'chunk')
const monacoModules = [
  ...new Set(
    chunks
      .flatMap(chunk => chunk.moduleIds)
      .filter(id => /(monaco-editor|YamlEditor|CodeEditor|BlameEditor|monaco-globals)/.test(id))
  )
]

if (monacoModules.length) {
  throw new Error(`YAML utilities retained Monaco modules:\n${monacoModules.join('\n')}`)
}
if (chunks.length !== 1) {
  throw new Error(`Expected one YAML utility chunk, received ${chunks.length}`)
}

const entry = chunks.find(chunk => chunk.isEntry)
if (!entry) throw new Error('No YAML utility consumer entry chunk was emitted')

console.log(JSON.stringify({ chunks: chunks.length, gzipBytes: gzipSync(entry.code).length, monacoModules: 0 }))
