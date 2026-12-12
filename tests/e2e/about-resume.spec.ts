import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'

test('the About bio links its claims to their evidence', async ({ page }) => {
  await page.goto('/about')
  const bio = page.locator('[data-bio]')
  await expect(bio.locator('p').first()).toHaveText(
    "I'm Udit Singh, a final-year IT student at ABES Engineering College (2027), focused on backend engineering and AI-agent tooling.",
  )
  const links: [RegExp, string][] = [
    [/^seven pull requests$/, 'is%3Amerged+repo%3Atwentyhq%2Ftwenty+repo%3Acorsairdev%2Fcorsair'],
    [/^Gmail data-loss bug$/, 'https://github.com/corsairdev/corsair/pull/1993'],
    [/^Square payment retry handling$/, 'https://github.com/corsairdev/corsair/pull/2240'],
    [
      /^a security flaw in Twenty's IMAP\/SMTP connections$/,
      'https://github.com/twentyhq/twenty/security/advisories/GHSA-9pfj-h2fx-29hg',
    ],
  ]
  for (const [name, href] of links) {
    const link = bio.getByRole('link', { name })
    await expect(link).toHaveCount(1)
    expect(await link.getAttribute('href')).toContain(href)
  }
})

test('the resume page serves the supplied one-page PDF, byte for byte', async ({
  page,
  request,
}) => {
  await page.goto('/resume')
  await expect(page.locator('main header p')).toHaveText(
    'My resume as a one-page PDF. If you need a phone number, email me.',
  )
  const download = page.getByRole('link', { name: 'Download resume (PDF)' })
  const href = await download.getAttribute('href')
  expect(href).toBe('/Udit_Singh_Resume.pdf')
  const res = await request.get(href!)
  expect(res.status()).toBe(200)
  expect(res.headers()['content-type']).toContain('application/pdf')
  const served = createHash('sha256')
    .update(await res.body())
    .digest('hex')
  const file = createHash('sha256')
    .update(readFileSync('public/Udit_Singh_Resume.pdf'))
    .digest('hex')
  expect(served).toBe(file)
})
