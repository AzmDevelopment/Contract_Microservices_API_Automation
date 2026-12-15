// @ts-check
const { defineConfig } = require('@playwright/test');
const config = require('./config/env.config');

module.exports = defineConfig({
  testDir: './tests',
  // One project per API version: run one with --project=v1 / v2 / v3 (or npm run test:v1 / test:v2 / test:v3).
  projects: [
    { name: 'v1', testDir: './tests/v1' },
    { name: 'v2', testDir: './tests/v2' },
    { name: 'v3', testDir: './tests/v3' },
  ],
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  retries: 1, // UAT/SB can fail transiently; a pass on retry is reported as "flaky"
  forbidOnly: !!process.env.CI,
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['json', { outputFile: 'test-results/results.json' }],
  ],
  // API-only project: no browser is launched.
  use: {
    baseURL: config.microUrl,
    ignoreHTTPSErrors: true,
  },
  metadata: { environment: config.env, baseURL: config.microUrl },
});
