import { resolve } from 'path'

import react from '@vitejs/plugin-react-swc'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['src/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'istanbul',
      include: ['src']
    },
    server: {
      deps: {
        inline: [/react/]
      }
    }
  },
  resolve: {
    alias: [
      {
        find: /^monaco-editor/,
        replacement: resolve(__dirname, 'config/mocks/monaco-editor.ts')
      },
      {
        find: '@views',
        replacement: resolve(__dirname, 'src')
      }
    ]
  }
})
