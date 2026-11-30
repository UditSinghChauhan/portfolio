import { expect, test } from '@playwright/test'
import { routes } from './support/routes'

for (const route of routes) {
  test(`${route} renders with one h1, its landmarks, and no console errors or CSP violations`, async ({
    page,
  }) => {
    const problems: string[] = []
    page.on('console', (m) => {
      if (m.type() === 'error') problems.push(m.text())
    })
    page.on('pageerror', (e) => problems.push(e.message))

    const response = await page.goto(route)
    expect(response?.status()).toBe(200)
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.getByRole('banner')).toBeVisible()
    await expect(page.getByRole('main')).toBeVisible()
    await expect(page.getByRole('contentinfo')).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible()
    await page.waitForLoadState('networkidle')
    expect(problems).toEqual([])
  })
}

test('unknown routes return 404 with the not-found page', async ({ page }) => {
  const response = await page.goto('/no-such-page')
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('This page does not exist')
})

test('security headers are set', async ({ request }) => {
  const h = (await request.get('/')).headers()
  expect(h['content-security-policy']).toContain("script-src 'self' 'unsafe-inline'")
  expect(h['content-security-policy']).not.toContain('unsafe-eval')
  expect(h['content-security-policy']).toContain("frame-ancestors 'none'")
  expect(h['referrer-policy']).toBe('strict-origin-when-cross-origin')
  expect(h['x-content-type-options']).toBe('nosniff')
  expect(h['x-powered-by']).toBeUndefined()
})

test('metadata uses the name "Udit Singh" and emits Person JSON-LD', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle('Udit Singh')
  const ld = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').textContent()) ?? '{}',
  )
  expect(ld['@type']).toBe('Person')
  expect(ld.name).toBe('Udit Singh')
  const og = await page.locator('meta[property="og:image"]').getAttribute('content')
  expect(og).toMatch(/opengraph-image/)
})
