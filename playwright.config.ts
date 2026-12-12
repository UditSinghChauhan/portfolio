import { existsSync } from 'node:fs'
import { defineConfig, devices } from '@playwright/test'

const port = Number(process.env.E2E_PORT ?? 3200)
const prodPort = port + 1

// The production-mode build (VERCEL_ENV=production: drafts left out), in .next-prod:
//   VERCEL_ENV=production NEXT_DIST_DIR=.next-prod pnpm build
// CI always builds it; locally its tests run when that folder exists.
const withProduction = !!process.env.CI || existsSync('.next-prod')

// Runs against production builds (`pnpm build` first), never the dev server.
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { trace: 'retain-on-failure' },
  projects: [
    {
      name: 'chromium',
      testIgnore: /\.prod\.spec\.ts$/,
      use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${port}` },
    },
    ...(withProduction
      ? [
          {
            name: 'production',
            testMatch: /\.prod\.spec\.ts$/,
            use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${prodPort}` },
          },
        ]
      : []),
  ],
  webServer: [
    {
      command: `pnpm start -p ${port}`,
      url: `http://localhost:${port}`,
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
    ...(withProduction
      ? [
          {
            command: `pnpm start -p ${prodPort}`,
            url: `http://localhost:${prodPort}`,
            env: { NEXT_DIST_DIR: '.next-prod' },
            reuseExistingServer: !process.env.CI,
            timeout: 60_000,
          },
        ]
      : []),
  ],
})
