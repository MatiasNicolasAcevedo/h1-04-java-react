import { defineConfig, devices } from '@playwright/test'

// The app is started by scripts/e2e.sh, which also sets E2E_PASSWORD and APP_TIME_ZONE.
export default defineConfig({
  testDir: './tests',
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:5173',
    timezoneId: process.env.APP_TIME_ZONE,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    // Only the local app: the icons and fonts it downloads must not decide a result
    launchOptions: {
      args: [
        '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost',
        // A microphone that beeps, allowed without asking
        '--use-fake-device-for-media-stream',
        '--use-fake-ui-for-media-stream',
      ],
    },
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
    {
      name: 'mobile',
      use: { ...devices['Desktop Chrome'], viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true },
    },
  ],
})
