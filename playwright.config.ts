import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  retries: process.env.CI ? 2 : 0,
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'retain-on-failure',
    video: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: [
    {
      command: 'npm run dev --workspace server',
      port: 8787,
      timeout: 120_000,
      reuseExistingServer: !process.env.CI,
      env: { NODE_ENV: 'development', PORT: '8787', FRONTEND_ORIGIN: 'http://localhost:5173' },
    },
    {
      command: 'npm run dev --workspace client',
      port: 5173,
      timeout: 120_000,
      reuseExistingServer: !process.env.CI,
    },
  ],
})
