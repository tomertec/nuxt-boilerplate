import { test, expect } from '@playwright/test'

test.describe('Items', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/auth/register')
    await page.fill('input[type="text"]', 'E2E User')
    await page.fill('input[type="email"]', `e2e-${Date.now()}@test.com`)
    await page.fill('input[type="password"]', 'password123')
    await page.click('button[type="submit"]')
    await page.waitForURL('/')
  })

  test('create an item', async ({ page }) => {
    await page.goto('/items')
    await page.click('text=New Item')
    await page.fill('input[placeholder="Item title..."]', 'Test Item')
    await page.fill('textarea', 'Test description')
    await page.click('button:has-text("Create")')
    await expect(page.locator('text=Test Item')).toBeVisible()
  })
})
