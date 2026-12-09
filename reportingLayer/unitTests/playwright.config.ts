import { defineConfig } from '@playwright/test';

// Uses Playwright's runner without browser fixtures or brand setup.
export default defineConfig({
  testDir: '.',
  testMatch: '**/*.test.ts',
  outputDir: '../../test-results/reporting-unit',
  projects: [{ name: 'reporting-unit' }],
  reporter: 'list',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  timeout: 10_000,
});
