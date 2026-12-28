import { gzipSync } from 'node:zlib'

import { build } from 'vite'

const MAX_LIGHT_GZIP_BYTES = 700_000
const heavyModulePattern = /(markdown-viewer|diff-viewer|message-bubble-with-markdown|highlight\.js|refractor|shiki)/

let bundle
await build({
  root: process.cwd(),
  configFile: false,
  logLevel: 'silent',
  define: {
    'process.env': JSON.stringify({}),
    'process.env.NODE_ENV': JSON.stringify('production')
  },
  plugins: [
    {
      name: 'light-consumer-entry',
      resolveId(id) {
        if (id === '/light-consumer.js') return id
      },
      load(id) {
        if (id === '/light-consumer.js') {
          return `import { Alert, Button, getIsMarkdown, Layout, NoData, Skeleton, Text } from '@harnessio/ui/components'
console.log(Alert, Button, getIsMarkdown, Layout, NoData, Skeleton, Text)`
        }
      }
    },
    {
      name: 'capture-consumer-bundle',
      generateBundle(_options, output) {
        bundle = output
      }
    }
  ],
  build: {
    write: false,
    sourcemap: false,
    rollupOptions: { input: '/light-consumer.js' }
  }
})

const chunks = Object.values(bundle).filter(output => output.type === 'chunk')
const entry = chunks.find(chunk => chunk.isEntry)
if (!entry) throw new Error('No consumer entry chunk was emitted')

const heavyModules = [...new Set(chunks.flatMap(chunk => chunk.moduleIds).filter(id => heavyModulePattern.test(id)))]
if (heavyModules.length) {
  throw new Error(`Light consumer retained heavy modules:\n${heavyModules.join('\n')}`)
}
if (chunks.length !== 1) {
  throw new Error(`Expected one light consumer chunk, received ${chunks.length}`)
}

const rawBytes = Buffer.byteLength(entry.code)
const gzipBytes = gzipSync(entry.code).length
if (gzipBytes > MAX_LIGHT_GZIP_BYTES) {
  throw new Error(`Light consumer is ${gzipBytes} gzip bytes; limit is ${MAX_LIGHT_GZIP_BYTES}`)
}

console.log(JSON.stringify({ chunks: chunks.length, rawBytes, gzipBytes, heavyModules: heavyModules.length }))

let lazyBundle
await build({
  root: process.cwd(),
  configFile: false,
  logLevel: 'silent',
  define: {
    'process.env': JSON.stringify({}),
    'process.env.NODE_ENV': JSON.stringify('production')
  },
  plugins: [
    {
      name: 'lazy-consumer-entry',
      resolveId(id) {
        if (id === '/lazy-consumer.js') return id
      },
      load(id) {
        if (id === '/lazy-consumer.js') {
          return `import { DataTable } from '@harnessio/ui/components/data-table'
import { DateRangeV2 } from '@harnessio/ui/components/date-range-v2'
import { Resizable } from '@harnessio/ui/components/resizable'
import { ChatDiffViewer } from '@harnessio/ui/components/chat-diff-viewer'
import { ChatPreviewWrapper } from '@harnessio/ui/components/chat-preview-wrapper'
import { DiffModeEnum, DiffViewer } from '@harnessio/ui/components/diff-viewer'
import { MarkdownViewer } from '@harnessio/ui/components/markdown-viewer'
import { MessageBubble } from '@harnessio/ui/components/message-bubble'
console.log(DataTable, DateRangeV2, Resizable, ChatDiffViewer, ChatPreviewWrapper, DiffModeEnum, DiffViewer, MarkdownViewer, MessageBubble)`
        }
      }
    },
    {
      name: 'capture-lazy-consumer-bundle',
      generateBundle(_options, output) {
        lazyBundle = output
      }
    }
  ],
  build: {
    write: false,
    sourcemap: false,
    rollupOptions: { input: '/lazy-consumer.js' }
  }
})

const lazyChunks = Object.values(lazyBundle).filter(output => output.type === 'chunk')
const lazyEntry = lazyChunks.find(chunk => chunk.isEntry)
if (!lazyEntry) throw new Error('No lazy consumer entry chunk was emitted')

const asyncChunks = lazyChunks.filter(chunk => !chunk.isEntry)
const expectedAsyncExports = [
  'DataTable',
  'DateRangeV2',
  'Resizable',
  'ChatDiffViewer',
  'ChatPreviewWrapper',
  'DiffViewer',
  'MarkdownViewer',
  'MessageBubble'
]
for (const name of expectedAsyncExports) {
  if (!asyncChunks.some(chunk => chunk.exports.includes(name))) {
    throw new Error(`${name} was not exported from an asynchronous chunk`)
  }
}
if (lazyEntry.dynamicImports.length < expectedAsyncExports.length) {
  throw new Error(
    `Expected at least ${expectedAsyncExports.length} dynamic imports, received ${lazyEntry.dynamicImports.length}`
  )
}

console.log(JSON.stringify({ lazyEntryChunks: lazyChunks.length, dynamicImports: lazyEntry.dynamicImports.length }))

let diffModeBundle
await build({
  root: process.cwd(),
  configFile: false,
  logLevel: 'silent',
  define: {
    'process.env': JSON.stringify({}),
    'process.env.NODE_ENV': JSON.stringify('production')
  },
  plugins: [
    {
      name: 'diff-mode-consumer-entry',
      resolveId(id) {
        if (id === '/diff-mode-consumer.js') return id
      },
      load(id) {
        if (id === '/diff-mode-consumer.js') {
          return `import { DiffModeEnum } from '@harnessio/ui/components/diff-mode-enum'
console.log(DiffModeEnum.Split)`
        }
      }
    },
    {
      name: 'capture-diff-mode-consumer-bundle',
      generateBundle(_options, output) {
        diffModeBundle = output
      }
    }
  ],
  build: {
    write: false,
    sourcemap: false,
    rollupOptions: { input: '/diff-mode-consumer.js' }
  }
})

const diffModeChunks = Object.values(diffModeBundle).filter(output => output.type === 'chunk')
const diffModeEntry = diffModeChunks.find(chunk => chunk.isEntry)
if (!diffModeEntry) throw new Error('No DiffModeEnum consumer entry chunk was emitted')

const diffModeGzipBytes = gzipSync(diffModeEntry.code).length
if (diffModeChunks.length !== 1 || diffModeGzipBytes > 5_000) {
  throw new Error(
    `DiffModeEnum pulled in its heavy implementation: ${diffModeChunks.length} chunks, ${diffModeGzipBytes} gzip bytes\n${diffModeEntry.moduleIds.join('\n')}`
  )
}

console.log(JSON.stringify({ diffModeChunks: diffModeChunks.length, diffModeGzipBytes }))
