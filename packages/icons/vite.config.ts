import { readdirSync } from 'fs'
import { basename, resolve } from 'path'

import { types } from '@babel/core'
import { defineConfig, type Plugin } from 'vite'
import svgr from 'vite-plugin-svgr'

const PACKAGE_ROOT = __dirname
const SVG_DIRECTORY = resolve(PACKAGE_ROOT, 'svg')
const VIRTUAL_ENTRY = 'virtual:@harnessio/icons'
const VIRTUAL_ENTRY_PATH = resolve(PACKAGE_ROOT, VIRTUAL_ENTRY)
const RESOLVED_VIRTUAL_ENTRY = `\0${VIRTUAL_ENTRY}`

function toComponentName(fileName: string): string {
  return `${basename(fileName, '.svg')
    .split(/[-_]/)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join('')}Icon`
}

const icons = readdirSync(SVG_DIRECTORY)
  .filter(fileName => fileName.endsWith('.svg'))
  .sort((a, b) => a.localeCompare(b))
  .map(fileName => ({ fileName, componentName: toComponentName(fileName) }))

if (!icons.length || new Set(icons.map(icon => icon.componentName)).size !== icons.length) {
  throw new Error('The SVG catalog is empty or contains duplicate component names')
}

function iconsEntryPlugin(): Plugin {
  return {
    name: 'harness-icons-entry',
    enforce: 'pre',
    resolveId(id) {
      if (id === VIRTUAL_ENTRY || id === VIRTUAL_ENTRY_PATH) return RESOLVED_VIRTUAL_ENTRY
    },
    load(id) {
      if (id !== RESOLVED_VIRTUAL_ENTRY) return

      const factoryPath = resolve(PACKAGE_ROOT, 'src/createIcon.tsx')
      const exports = icons.map(icon => {
        const svgPath = `${resolve(SVG_DIRECTORY, icon.fileName)}?react`
        return `export { default as ${icon.componentName} } from ${JSON.stringify(svgPath)}`
      })
      return `export { createIcon } from ${JSON.stringify(factoryPath)}\n${exports.join('\n')}`
    },
    generateBundle() {
      const declarations = icons.map(icon => `export declare const ${icon.componentName}: IconComponent`)
      this.emitFile({
        type: 'asset',
        fileName: 'index.d.ts',
        source: `import type { ForwardRefExoticComponent, RefAttributes } from 'react'
import type { IconProps } from './src/createIcon'

export { createIcon, type IconOptions, type IconProps } from './src/createIcon'

type IconComponent = ForwardRefExoticComponent<Omit<IconProps, 'ref'> & RefAttributes<SVGSVGElement>>

${declarations.join('\n')}
`
      })
    }
  }
}

export default defineConfig({
  plugins: [
    iconsEntryPlugin(),
    svgr({
      include: '**/*.svg?react',
      svgrOptions: {
        jsxRuntime: 'automatic',
        template: ({ componentName, jsx }, { options, tpl }) => {
          const filePath = (options.state as typeof options.state & { filePath?: string }).filePath
          const displayName = types.stringLiteral(
            filePath ? toComponentName(filePath) : `${componentName.replace(/^Svg/, '')}Icon`
          )
          const children = types.jsxFragment(types.jsxOpeningFragment(), types.jsxClosingFragment(), jsx.children)
          return tpl`
            import { createIcon } from '@icons/createIcon'
            const ${componentName} = /*#__PURE__*/ createIcon(${displayName}, ${children})
            export default ${componentName}
          `
        }
      },
      esbuildOptions: {
        jsx: 'automatic'
      }
    })
  ],
  resolve: {
    alias: {
      '@icons/createIcon': resolve(PACKAGE_ROOT, 'src/createIcon.tsx')
    }
  },
  esbuild: {
    jsx: 'automatic'
  },
  build: {
    target: 'es2020',
    sourcemap: true,
    lib: {
      entry: VIRTUAL_ENTRY,
      formats: ['es'],
      fileName: 'index'
    },
    rollupOptions: {
      external: ['react', 'react/jsx-runtime'],
      output: {
        preserveModules: true,
        preserveModulesRoot: PACKAGE_ROOT,
        entryFileNames: chunk => (chunk.facadeModuleId === RESOLVED_VIRTUAL_ENTRY ? 'index.js' : '[name].js')
      }
    }
  }
})
