import { join } from 'node:path'
import { expect, test, type Page } from '@playwright/test'
import { accentAllowed, layoutRoles, routes, viewports } from './support/routes'

const auditPath = join(import.meta.dirname, 'support', 'audit-roles.js')

type Audit = { failures: string[]; checked: number; matched: string[] }

// The audit is injected as an inline script, which the site's own CSP (correctly) blocks.
test.use({ bypassCSP: true })

async function audit(page: Page): Promise<Audit> {
  await page.addScriptTag({ path: auditPath })
  return page.evaluate(
    ([roles, allowed]) =>
      (window as unknown as { auditRoles: (r: unknown, a: unknown) => Audit }).auditRoles(
        roles,
        allowed,
      ),
    [layoutRoles, accentAllowed] as const,
  )
}

for (const theme of ['light', 'dark'] as const) {
  for (const [vp, size] of [
    ['desktop', viewports.desktop],
    ['phone', viewports.phone],
  ] as const) {
    test(`colour roles hold in ${theme} at ${vp}`, async ({ page }) => {
      await page.setViewportSize(size)
      await page.emulateMedia({ colorScheme: theme })
      const seen = new Set<string>()
      for (const route of routes) {
        await page.goto(route)
        const result = await audit(page)
        result.matched.forEach((s) => seen.add(s))
        expect(result.failures, `${route} (${result.checked} role checks)`).toEqual([])
      }
      // Every role selector must match somewhere, or the table has a typo. Checked at desktop only:
      // some elements (the header's theme toggle) are hidden on phones by design.
      if (vp === 'desktop') {
        expect(Object.keys(layoutRoles).filter((s) => !seen.has(s))).toEqual([])
      }
    })
  }
}

test('negative control: the audit catches a wrong role colour', async ({ page }) => {
  await page.goto('/work')
  await page.addStyleTag({
    content: 'nav a:not([aria-current]) { color: var(--ink-3) !important }',
  })
  const result = await audit(page)
  expect(result.failures.some((f) => f.startsWith('ROLE nav a:not([aria-current])'))).toBe(true)
})

test('negative control: the audit catches a stray accent', async ({ page }) => {
  await page.goto('/')
  await page.addStyleTag({ content: 'footer p { color: var(--accent) !important }' })
  const result = await audit(page)
  expect(result.failures.some((f) => f.startsWith('ACCENT p.'))).toBe(true)
})
