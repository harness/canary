import { resolve } from 'path'

import react from '@vitejs/plugin-react-swc'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['src/**/*.test.{ts,tsx}'],
    server: {
      deps: {
        inline: [/react/]
      }
    }
  },
  resolve: {
    alias: {
      '@views': resolve(__dirname, 'src')
    }
  }
})
