import { defineConfig, devices } from '@playwright/test';

// Page, accessibility and phone-width tests run against the built site served
// by the Worker locally (wrangler dev), so the security headers, the 404 page
// and /mcp behave as they do when deployed. The build needs the library's data
// file in src/data/library.json first (see README).
const PORT = 8791;

export default defineConfig({
  testDir: 'tests',
  testMatch: ['e2e/**/*.spec.ts', 'acceptance/**/*.spec.ts'],
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: `http://127.0.0.1:${PORT}` },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
    { name: 'phone', use: { ...devices['Desktop Chrome'], viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true } },
  ],
  webServer: {
    command: `corepack pnpm@10.34.5 build && corepack pnpm@10.34.5 exec wrangler dev --local --ip 127.0.0.1 --port ${PORT}`,
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
