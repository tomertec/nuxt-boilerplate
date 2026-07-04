import { test, expect } from '@playwright/test'

test.describe('Items', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/auth/register')
    await page.waitForLoadState('networkidle')
    await page.fill('input[type="text"]', 'E2E User')
    await page.fill('input[type="email"]', `e2e-${Date.now()}@test.com`)
    await page.fill('input[type="password"]', 'password123')
    await page.click('button[type="submit"]')
    await page.waitForURL('/', { timeout: 30_000 })
  })

  test('create an item', async ({ page }) => {
    await page.goto('/items')
    await page.waitForLoadState('networkidle')
    await page.click('text=New Item')
    await page.fill('input[placeholder="Item title..."]', 'Test Item')
    await page.fill('textarea', 'Test description')
    // Exact match — avoids also matching the empty-state "Create Item" button
    await page.getByRole('button', { name: 'Create', exact: true }).click()
    // .first() — items persist, so earlier runs may have created "Test Item" too
    await expect(page.locator('text=Test Item').first()).toBeVisible({ timeout: 15_000 })
  })
})
