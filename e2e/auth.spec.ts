import { test, expect } from '@playwright/test'

test.describe('Auth', () => {
  const email = `test-${Date.now()}@example.com`

  test('register new account', async ({ page }) => {
    await page.goto('/auth/register')
    await page.waitForLoadState('networkidle')
    await page.fill('input[type="text"]', 'Test User')
    await page.fill('input[type="email"]', email)
    await page.fill('input[type="password"]', 'password123')
    await page.click('button[type="submit"]')
    // Generous timeout: the dev server compiles the "/" route on first visit
    await expect(page).toHaveURL('/', { timeout: 30_000 })
  })

  test('logout and login', async ({ page }) => {
    await page.goto('/auth/login')
    await page.waitForLoadState('networkidle')
    await page.fill('input[type="email"]', email)
    await page.fill('input[type="password"]', 'password123')
    await page.click('button[type="submit"]')
    await expect(page).toHaveURL('/', { timeout: 30_000 })
  })

  test('invalid login shows error', async ({ page }) => {
    await page.goto('/auth/login')
    await page.waitForLoadState('networkidle')
    await page.fill('input[type="email"]', 'wrong@example.com')
    await page.fill('input[type="password"]', 'wrongpass')
    await page.click('button[type="submit"]')
    // A rejection toast appears (message varies: invalid credentials, or rate-limited).
    // Use .last() to target the visible title — the toast also renders an sr-only alert span.
    await expect(
      page.getByText(/Invalid credentials|Too many requests|Login failed/).last(),
    ).toBeVisible({ timeout: 15_000 })
  })
})
