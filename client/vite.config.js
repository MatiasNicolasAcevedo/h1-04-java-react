import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ command, mode }) => {
  if (command === 'build' && !loadEnv(mode, import.meta.dirname).VITE_API_URL) {
    throw new Error('VITE_API_URL is missing: export the base URL of the API, e.g. VITE_API_URL=https://api.example.com npm run build')
  }

  return {
    plugins: [react()],
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: './src/test/setup.js',
      // Fixed values, so a local client/.env never changes a result
      env: { VITE_API_URL: 'http://localhost:8080', VITE_DEMO_PASSWORD: '' },
      coverage: {
        provider: 'v8',
        reporter: ['text-summary', 'html'],
        include: ['src/**/*.{js,jsx}'],
        exclude: ['src/**/*.test.{js,jsx}', 'src/test/**', 'src/main.jsx'],
        // Baseline, rounded down: raise it when coverage grows, never lower it (docs/TESTING.md §5).
        // No functions/branches: v8 counts a file never loaded as one of each, so a new test can lower them.
        thresholds: { lines: 4, statements: 4 },
      },
    },
  }
})
