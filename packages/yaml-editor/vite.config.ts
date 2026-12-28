import { resolve } from 'path'

import react from '@vitejs/plugin-react-swc'
import { defineConfig } from 'vite'
import dts from 'vite-plugin-dts'
import monacoEditorPlugin from 'vite-plugin-monaco-editor'

import pkg from './package.json'

const external = Object.keys(pkg.devDependencies || [])
  .concat(Object.keys(pkg.peerDependencies || []))
  .concat(Object.keys(pkg.peerDependencies || []))
  .concat([
    'monaco-editor/esm/vs/editor/standalone/browser/standaloneServices.js',
    'monaco-editor/esm/vs/editor/standalone/browser/outlineModel.js',
    'monaco-editor/esm/vs/editor/standalone/browser/ILanguageFeaturesService.js'
  ])

export default defineConfig({
  define: { 'process.env.NODE_ENV': '"production"' },
  plugins: [
    react(),
    dts({
      outDir: 'dist',
      tsconfigPath: './tsconfig.json',
      // Keep tests and test mocks out of the published type declarations.
      exclude: ['src/**/*.test.ts', 'src/**/*.test.tsx', 'src/**/__tests__/**', 'config/**', 'playground/**']
    }),
    monacoEditorPlugin.default({ customWorkers: [{ entry: 'monaco-yaml/yaml.worker', label: 'yaml' }] })
  ],
  build: {
    sourcemap: true,
    copyPublicDir: false,
    lib: {
      entry: {
        index: resolve(__dirname, 'src/index.ts'),
        utils: resolve(__dirname, 'src/utils.ts'),
        context: resolve(__dirname, 'src/context.ts')
      },
      name: 'yaml-editor',
      fileName: (format, entryName) => `${entryName}.${format === 'es' ? 'js' : 'cjs'}`,
      formats: ['es', 'cjs']
    },
    rollupOptions: { external }
  }
})
