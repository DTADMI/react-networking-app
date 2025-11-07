import { test, expect } from '@playwright/test'

// Basic smoke E2E: home loads and shows CTA when unauthenticated
// In CI, we run dev servers (server on 8787 and client on 5173) via playwright.config.ts

test('guest sees welcome and sign in CTA', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText(/Welcome to LinkNet/i)).toBeVisible()
  await expect(page.getByRole('link', { name: /Sign in/i })).toBeVisible()
})
