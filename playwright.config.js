import { defineConfig, devices } from '@playwright/test';

// Uses the real Chrome, here and on GitHub, because the hero video needs its MP4 support.
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  workers: 4,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: 'http://127.0.0.1:4174', channel: 'chrome', trace: 'on-first-retry', actionTimeout: 10_000 },
  webServer: { command: 'node tests/server.js 4174', url: 'http://127.0.0.1:4174', reuseExistingServer: false },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
    { name: 'phone', use: { ...devices['Pixel 7'], channel: 'chrome' }, testMatch: /(pages|clicks)\.spec\.js/ },
  ],
});
