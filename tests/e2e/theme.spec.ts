import { expect, test } from '@playwright/test'

test('first paint follows the system theme, before hydration', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  // Block every script file: only the inline head script can set the theme.
  await page.route('**/_next/static/**/*.js', (route) => route.abort())
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

test('the toggle switches, persists across reloads, and labels the next action', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/')
  const toggle = page.getByRole('banner').getByRole('button', { name: 'Switch to dark theme' })
  await expect(toggle).toBeVisible()
  await expect(toggle).toHaveAttribute('data-tip', 'Switch to dark theme')

  await toggle.click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(
    page.getByRole('banner').getByRole('button', { name: 'Switch to light theme' }),
  ).toBeVisible()

  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

test('without a stored choice, the page follows system changes live', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

test('on phones the toggle sits in the footer, not the header', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.getByRole('banner').getByRole('button', { name: /theme/ })).toBeHidden()
  await expect(page.getByRole('contentinfo').getByRole('button', { name: /theme/ })).toBeVisible()
})
