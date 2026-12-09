import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:3000'
const testSecret = 'playwright-only-secret-not-for-production'

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  globalSetup: './tests/e2e/global-setup.ts',
  use: {
    baseURL,
    browserName: 'chromium',
    viewport: { width: 1280, height: 800 },
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'node ./node_modules/next/dist/bin/next dev --hostname 127.0.0.1 --port 3000',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      NODE_ENV: 'development',
      DB_DRIVER: 'sqlite',
      DATABASE_URL: 'file:./playwright-test.db',
      PAYLOAD_SECRET: testSecret,
      SITE_URL: baseURL,
      SITE_INDEXABLE: 'false',
      ENABLE_ORDERS: 'true',
      ENABLE_LEADS: 'true',
      LEGAL_READY: 'false',
      ALLOW_LOCAL_SQLITE: 'true',
      DEMO_MODE: 'false',
    },
  },
})
