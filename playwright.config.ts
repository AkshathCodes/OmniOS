import { defineConfig } from '@playwright/test'

const browserPath = process.env.OMNIOS_BROWSER_PATH
const baseURL = process.env.OMNIOS_BASE_URL ?? 'http://127.0.0.1:4173'

export default defineConfig({
  testDir: './tests',
  timeout: 20_000,
  fullyParallel: true,
  workers: 2,
  use: {
    baseURL,
    viewport: { width: 1440, height: 900 },
    launchOptions: browserPath ? { executablePath: browserPath } : {},
    reducedMotion: 'reduce',
  },
  webServer: process.env.OMNIOS_BASE_URL ? undefined : {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: baseURL,
    reuseExistingServer: true,
  },
})
