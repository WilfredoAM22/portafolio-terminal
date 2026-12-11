import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    exclude: ['tests/**', 'node_modules/**', 'dist/**'],
    setupFiles: ['./src/test/setup.js'],
  },
})
