import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'

// Realistic visible heights: browser chrome removed (gate decision, Phase 1).
const fitViewports = [
  { width: 1440, height: 790 },
  { width: 1366, height: 650 },
  { width: 390, height: 660 },
] as const

for (const theme of ['light', 'dark'] as const) {
  for (const vp of fitViewports) {
    test(`hero actions are visible without scrolling at ${vp.width}x${vp.height} (${theme})`, async ({
      page,
    }) => {
      await page.setViewportSize(vp)
      await page.emulateMedia({ colorScheme: theme })
      await page.goto('/')
      // View work and Resume are above the fold everywhere. On phones the contact row falls below it
      // since the proof line carries star counts (measured and reported at the gate, not asserted).
      const work = await page.getByRole('link', { name: 'View work' }).first().boundingBox()
      expect(work!.y + work!.height).toBeLessThanOrEqual(vp.height)
      if (vp.width >= 768) {
        // Desktop: the whole contact row too. At 1366x650 the actions must end by 610 px, the gate's
        // condition for keeping the star clause in the proof line.
        const contact = await page.locator('[data-hero-contact]').boundingBox()
        const limit = vp.height === 650 ? 610 : vp.height
        expect(contact!.y + contact!.height).toBeLessThanOrEqual(limit)
      }
      // At 1440x790 "Selected work" peeks above the fold: at least the top 24 px of the heading shows.
      if (vp.width === 1440) {
        const heading = await page.getByRole('heading', { name: 'Selected work' }).boundingBox()
        expect(heading!.y + 24).toBeLessThanOrEqual(vp.height)
      }
    })
  }
}

test('section spacing after the hero exceeds every gap inside the work section', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 650 })
  await page.goto('/')
  const gaps = await page.evaluate(() => {
    const hero = document.querySelector('[aria-labelledby="hero-name"]')!.getBoundingClientRect()
    const work = document.querySelector('[aria-labelledby="work-title"]')!
    const heading = work.querySelector('h2')!.getBoundingClientRect()
    const list = work.querySelector('ul')!.getBoundingClientRect()
    return {
      section: work.getBoundingClientRect().top - hero.bottom,
      inner: list.top - heading.bottom,
    }
  })
  expect(gaps.section).toBeGreaterThan(gaps.inner)
})

test('every proof link lands on this site, on an element that exists', async ({ page }) => {
  await page.goto('/')
  const hrefs = await page
    .locator('[data-hero-body] > p:nth-of-type(2) a')
    .evaluateAll((as) => as.map((a) => a.getAttribute('href') ?? ''))
  expect(hrefs).toHaveLength(4)
  for (const href of hrefs) {
    expect(href.startsWith('/'), href).toBe(true)
    const [path, id] = href.split('#')
    await page.goto(path!)
    await expect(page.locator(`[id="${id}"]`), href).toHaveCount(1)
  }
})

test('the proof line counts merged PRs and stars from the ledger and glosses the names', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page.getByRole('link', { name: '7 PRs merged' })).toBeVisible()
  const proof = page.locator('[data-hero-body] > p:nth-of-type(2)')
  await expect(proof).toContainText(
    'MarketLab, my stock-exchange simulator, rebuilds its exact state after a restart by',
  )
  await expect(proof).toContainText('Scout, my research agent,')
  // Star counts come from content/oss.json, rounded down; never typed into the component.
  const oss = JSON.parse(readFileSync('content/oss.json', 'utf8')) as {
    projects: Record<string, { stars: number }>
  }
  const k = (n: number) => `${Math.floor(n / 1000)}k`
  await expect(proof).toContainText(
    `into Twenty and Corsair, open-source projects with ${k(oss.projects.Twenty!.stars)} and ${k(oss.projects.Corsair!.stars)} GitHub stars, and`,
  )
})

test('the hero email is visible and a mailto link; Copy copies it without changing width', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/')
  const row = page.locator('[data-hero-contact]')
  const button = row.getByRole('button', { name: /Copy email address/ })
  const before = await button.boundingBox()
  await expect(row.getByRole('link', { name: 'uditsinghchauhan720@gmail.com' })).toHaveAttribute(
    'href',
    'mailto:uditsinghchauhan720@gmail.com',
  )
  await expect(row.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
    'href',
    'https://github.com/UditSinghChauhan',
  )
  await expect(row.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute(
    'href',
    /linkedin\.com\/in\//,
  )
  await expect(row.getByRole('link', { name: 'X' })).toHaveCount(0) // X stays in the footer
  await button.click()
  await expect(button).toContainText('Copied')
  const after = await button.boundingBox()
  expect(after!.width).toBe(before!.width)
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    'uditsinghchauhan720@gmail.com',
  )
})

test('the portrait renders at 320 x 400 CSS px on desktop from the hero source', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const img = page.getByRole('img', { name: /yellow kurta/ })
  const box = await img.boundingBox()
  expect(Math.round(box!.width)).toBe(320)
  expect(Math.round(box!.height)).toBe(400)
  const src = await img.evaluate((el: HTMLImageElement) => el.currentSrc)
  expect(src).toContain('hero.')
  expect(src).not.toContain('hero-small')
  expect(await img.getAttribute('fetchpriority')).toBe('high')
  expect(await img.getAttribute('loading')).toBe('eager')
})

test.describe('on a phone', () => {
  test.use({
    viewport: { width: 390, height: 660 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  })

  test('the portrait is 72 x 90 (4:5) beside the name, from its own small source', async ({
    page,
  }) => {
    await page.goto('/')
    const img = page.getByRole('img', { name: /yellow kurta/ })
    await expect(img).toHaveJSProperty('complete', true)
    const box = await img.boundingBox()
    const name = await page.locator('#hero-name').boundingBox()
    expect(Math.round(box!.width)).toBe(72)
    expect(Math.round(box!.height)).toBe(90)
    expect(box!.x).toBeGreaterThan(name!.x + name!.width - 1) // to the right of the name
    expect(box!.y + box!.height).toBeLessThan(660)
    const src = await img.evaluate((el: HTMLImageElement) => el.currentSrc)
    expect(src).toContain('hero-small')
    expect(await img.evaluate((el) => getComputedStyle(el).borderRadius)).toBe('0px')
  })

  test('work rows show an arrow without hover, and "All work" is the last row', async ({
    page,
  }) => {
    await page.goto('/')
    const rows = page.locator('[aria-labelledby="work-title"] ul > li')
    await expect(rows.locator('[data-row-arrow]').first()).toBeVisible()
    await expect(rows.last().getByRole('link', { name: /All work/ })).toBeVisible()
    // The heading-row link is desktop only (display: none here), so only the last row is exposed.
    await expect(
      page.locator('[aria-labelledby="work-title"]').getByRole('link', { name: /All work/ }),
    ).toHaveCount(1)
  })
})

test('the work preview follows hover and focus, and shows the first project by default', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const opacity = (i: number) =>
    page.locator(`[data-preview="${i}"]`).evaluate((el) => getComputedStyle(el).opacity)
  await expect.poll(() => opacity(0)).toBe('1')
  await page.locator('[data-row="2"]').hover()
  await expect.poll(() => opacity(2)).toBe('1')
  await expect.poll(() => opacity(0)).toBe('0')
  await page.mouse.move(0, 0)
  await page.locator('[data-row="3"]').focus()
  await expect.poll(() => opacity(3)).toBe('1')
})

test('the home ledger lists merged pull requests only, with star counts from the data', async ({
  page,
}) => {
  await page.goto('/')
  const section = page.locator('[aria-labelledby="oss-title"]')
  const rows = section.locator('li')
  await expect(rows).toHaveCount(7)
  await expect(rows.filter({ hasText: 'Proposed & built' })).toHaveCount(2)
  await expect(rows.filter({ hasText: 'Found & fixed' })).toHaveCount(3)
  await expect(section.locator('[data-oss-context]')).toContainText(/has \d+k GitHub stars/)
})

test('Now shows the three current lines', async ({ page }) => {
  await page.goto('/')
  const items = page.locator('[aria-labelledby="now-title"] li')
  await expect(items).toHaveCount(3)
  await expect(items.first()).toContainText('Contributing integrations and fixes to Corsair')
})
