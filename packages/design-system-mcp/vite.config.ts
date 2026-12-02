import { builtinModules } from 'node:module'
import { resolve } from 'node:path'

import { defineConfig } from 'vite'

import pkg from './package.json'

const external: string[] = [
  ...builtinModules,
  ...builtinModules.map(name => `node:${name}`),
  ...Object.keys(pkg.dependencies)
]

export default defineConfig({
  build: {
    target: 'node18',
    ssr: true,
    sourcemap: true,
    lib: {
      entry: {
        index: resolve(__dirname, 'src/index.ts'),
        cli: resolve(__dirname, 'src/cli.ts')
      },
      formats: ['es']
    },
    rollupOptions: {
      external: id => external.some(dep => id === dep || id.startsWith(`${dep}/`)),
      output: {
        entryFileNames: '[name].js',
        banner: chunk => (chunk.name === 'cli' ? '#!/usr/bin/env node' : '')
      }
    }
  }
})
