import { defineConfig } from '@playwright/test';

/**
 * Smoke tests for scottcl.com.
 *
 * Base URL defaults to production; override with BASE_URL to target a preview
 * or local build (e.g. `BASE_URL=http://localhost:4173 npx playwright test`).
 */
export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: process.env.BASE_URL || 'https://scottcl.com',
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
});
