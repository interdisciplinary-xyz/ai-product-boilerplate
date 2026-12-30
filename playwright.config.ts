import { defineConfig, devices } from '@playwright/test';

import { E2E } from './e2e/support/environment';

/**
 * The suite runs against a PRODUCTION build with the mock model, on a database
 * of its own that `e2e/support/prepare-database.ts` drops first.
 */
export default defineConfig({
  expect: { timeout: 10_000 },
  forbidOnly: Boolean(process.env.CI),
  fullyParallel: true,
  globalSetup: './e2e/support/prepare-database.ts',
  projects: [
    { name: 'desktop', use: devices['Desktop Chrome'] },
    { grep: /@mobile/, name: 'mobile', use: devices['Pixel 7'] },
  ],
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  retries: process.env.CI ? 1 : 0,
  testDir: './e2e',
  testMatch: '**/*.e2e.ts',
  timeout: 30_000,
  use: { baseURL: E2E.origin, trace: 'retain-on-failure' },
  webServer: {
    command: `pnpm exec next start -p ${E2E.port}`,
    env: {
      AI_MONTHLY_BUDGET_USD: '2',
      AI_PROVIDER: 'mock',
      ANTHROPIC_API_KEY: '',
      MONGODB_URI: E2E.mongoUri,
      PAYLOAD_ENSURE_INDEXES: 'true',
      PAYLOAD_SECRET: 'only-for-the-e2e-suite-0123456789abcdef',
      SITE_URL: E2E.origin,
    },
    // Not /health: globalSetup drops the database after the server is up.
    url: `${E2E.origin}/robots.txt`,
  },
  workers: 4,
});
