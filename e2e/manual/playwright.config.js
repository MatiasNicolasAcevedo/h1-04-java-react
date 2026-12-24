import { defineConfig } from '@playwright/test'

// The screenshots of the user manual, on a computer and on a phone: ./scripts/e2e.sh --config=manual/playwright.config.js
export default defineConfig({
  testDir: '.',
  outputDir: '../test-results',
  workers: 1, // Both sizes share the data of the app
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:5173',
    locale: 'es-AR',
    timezoneId: process.env.APP_TIME_ZONE,
    deviceScaleFactor: 2,
    launchOptions: { args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost'] },
  },
  // If a size changes, change it also in client/src/Components/Manual/Screenshot.jsx
  projects: [
    { name: 'desktop', use: { viewport: { width: 1024, height: 640 } } },
    { name: 'mobile', use: { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true } },
  ],
})
