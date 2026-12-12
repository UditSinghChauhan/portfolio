import { readFileSync, readdirSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { routes } from './support/routes'

// Runs against the production-mode build (VERCEL_ENV=production, in .next-prod; see playwright.config.ts):
// what visitors to the live site get while case studies are drafts.

const projects = readdirSync('content/projects').map((file) => {
  const src = readFileSync(`content/projects/${file}`, 'utf8')
  const field = (name: string) => new RegExp(`^${name}: (\\S+)$`, 'm').exec(src)?.[1]
  return {
    slug: file.replace(/\.mdx$/, ''),
    draft: /^draft: true$/m.test(src),
    repo: field('repo'),
    demo: field('demo'),
    demoNote: /^demoNote: /m.test(src),
  }
})
const drafts = projects.filter((p) => p.draft)

test('a draft row has no arrow and no case-study link, and shows its code and live demo instead', async ({
  page,
}) => {
  let checked = 0
  for (const route of ['/', '/work']) {
    await page.goto(route)
    for (const p of drafts) {
      const row = page.locator(`[data-project="${p.slug}"]`)
      if ((await row.count()) === 0) continue // home lists featured projects only
      checked++
      // The arrow promises a case study.
      await expect(row, `${route} ${p.slug}`).not.toContainText('→')
      await expect(row.locator(`a[href^="/work/${p.slug}"]`)).toHaveCount(0)
      const code = row.getByRole('link', { name: 'Code', exact: true })
      const demo = row.getByRole('link', { name: 'Live demo', exact: true })
      await expect(code).toHaveCount(p.repo ? 1 : 0)
      await expect(demo).toHaveCount(p.demo ? 1 : 0)
      if (p.repo) await expect(code).toHaveAttribute('href', p.repo)
      if (p.demo) await expect(demo).toHaveAttribute('href', p.demo)
      await expect(row.locator('[data-demo-note]')).toHaveCount(p.demo && p.demoNote ? 1 : 0)
      // Quiet links: a 44 px target each, in ink-2 like the summary (these render only in production, so
      // the role audit in roles.spec.ts never sees them).
      const summaryColor = await row
        .locator('p')
        .first()
        .evaluate((el) => getComputedStyle(el).color)
      for (const link of await row.locator('[data-project-links] a').all()) {
        const box = await link.boundingBox()
        expect(box!.height, `${route} ${p.slug} link height`).toBeGreaterThanOrEqual(44)
        expect(await link.evaluate((el) => getComputedStyle(el).color)).toBe(summaryColor)
      }
    }
  }
  expect(checked, 'draft rows checked').toBeGreaterThan(0)

  // DevAgent (More work) has no demo, so its row is just the summary, the status line and "Code".
  await page.goto('/work')
  const devagent = page.locator('[data-project="devagent"]')
  await expect(devagent).not.toContainText('→')
  await expect(devagent.getByRole('link', { name: 'Code', exact: true })).toHaveAttribute(
    'href',
    'https://github.com/UditSinghChauhan/devagent',
  )
  await expect(devagent.getByRole('link', { name: 'Live demo', exact: true })).toHaveCount(0)
  await expect(devagent).toContainText('Research, in progress')

  // The /work lead promises every project links to its code: each draft row on /work has "Code".
  for (const p of drafts) {
    await expect(
      page.locator(`[data-project="${p.slug}"]`).getByRole('link', { name: 'Code', exact: true }),
      p.slug,
    ).toHaveCount(1)
  }
})

test('a draft case study is a 404, and nothing links to it or lists it in the sitemap', async ({
  page,
  request,
}) => {
  for (const p of drafts) {
    const res = await request.get(`/work/${p.slug}`)
    expect(res.status(), p.slug).toBe(404)
    expect(await res.text()).not.toContain('TODO(content)')
  }
  const sitemap = await (await request.get('/sitemap.xml')).text()
  for (const p of drafts) expect(sitemap).not.toContain(`/work/${p.slug}`)
  for (const route of ['/', '/work', '/about']) {
    await page.goto(route)
    for (const p of drafts) {
      await expect(page.locator(`a[href^="/work/${p.slug}"]`), `${route} -> ${p.slug}`).toHaveCount(
        0,
      )
    }
  }
})

test('no published page says TODO(content)', async ({ page }) => {
  for (const route of routes.filter((r) => !r.startsWith('/work/'))) {
    await page.goto(route)
    expect(await page.locator('body').innerText(), route).not.toContain('TODO(content)')
  }
})
