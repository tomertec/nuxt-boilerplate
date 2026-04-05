import { test, expect } from '@playwright/test'

test.describe('Auth', () => {
  const email = `test-${Date.now()}@example.com`

  test('register new account', async ({ page }) => {
    await page.goto('/auth/register')
    await page.fill('input[type="text"]', 'Test User')
    await page.fill('input[type="email"]', email)
    await page.fill('input[type="password"]', 'password123')
    await page.click('button[type="submit"]')
    await expect(page).toHaveURL('/')
  })

  test('logout and login', async ({ page }) => {
    await page.goto('/auth/login')
    await page.fill('input[type="email"]', email)
    await page.fill('input[type="password"]', 'password123')
    await page.click('button[type="submit"]')
    await expect(page).toHaveURL('/')
  })

  test('invalid login shows error', async ({ page }) => {
    await page.goto('/auth/login')
    await page.fill('input[type="email"]', 'wrong@example.com')
    await page.fill('input[type="password"]', 'wrongpass')
    await page.click('button[type="submit"]')
    await expect(page.locator('[role="status"]')).toBeVisible()
  })
})
