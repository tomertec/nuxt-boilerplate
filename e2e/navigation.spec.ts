import { test, expect } from '@playwright/test'

test.describe('Navigation', () => {
  test('sidebar links work', async ({ page }) => {
    await page.goto('/auth/register')
    await page.waitForLoadState('networkidle')
    await page.fill('input[type="text"]', 'Nav User')
    await page.fill('input[type="email"]', `nav-${Date.now()}@test.com`)
    await page.fill('input[type="password"]', 'password123')
    await page.click('button[type="submit"]')
    await page.waitForURL('/', { timeout: 30_000 })

    await page.click('text=Items')
    await expect(page).toHaveURL('/items', { timeout: 15_000 })

    await page.click('text=Settings')
    await expect(page).toHaveURL('/settings', { timeout: 15_000 })

    await page.click('text=Dashboard')
    await expect(page).toHaveURL('/', { timeout: 15_000 })
  })
})
