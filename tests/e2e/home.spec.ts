import { expect, test, type Locator } from '@playwright/test'

// Realistic visible heights: browser chrome removed (gate decisions, Phases 1 and 3). Phones use real
// mobile emulation, so no desktop scrollbar narrows the layout.
const fitViewports = [
  { width: 1440, height: 790, mobile: false },
  { width: 1366, height: 650, mobile: false },
  { width: 390, height: 660, mobile: true },
  { width: 375, height: 667, mobile: true },
  { width: 360, height: 640, mobile: true },
] as const

for (const vp of fitViewports) {
  test.describe(`hero fit at ${vp.width}x${vp.height}`, () => {
    test.use({
      viewport: { width: vp.width, height: vp.height },
      isMobile: vp.mobile,
      hasTouch: vp.mobile,
      deviceScaleFactor: vp.mobile ? 3 : 1,
    })
    for (const theme of ['light', 'dark'] as const) {
      test(`actions are visible without scrolling (${theme})`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: theme })
        await page.goto('/')
        const bottom = async (el: Locator) => {
          const box = (await el.boundingBox())!
          return box.y + box.height
        }
        // View work and Resume, at every size.
        for (const name of ['View work', 'Resume']) {
          const button = page.locator('[data-hero-body]').getByRole('link', { name, exact: true })
          expect(await bottom(button), name).toBeLessThanOrEqual(vp.height)
        }
        const contact = page.locator('[data-hero-contact]')
        if (!vp.mobile) {
          // Desktop: the whole contact row, and "Selected work" peeks (its top 24 px show).
          expect(await bottom(contact)).toBeLessThanOrEqual(vp.height)
          const heading = page.getByRole('heading', { name: 'Selected work' })
          expect((await heading.boundingBox())!.y + 24).toBeLessThanOrEqual(vp.height)
        } else if (vp.width === 390) {
          // 390x660: the email and Copy; GitHub and LinkedIn wrap below the fold (accepted).
          const email = contact.getByRole('link', { name: /@/ })
          const copy = contact.getByRole('button', { name: /Copy email address/ })
          expect(Math.max(await bottom(email), await bottom(copy))).toBeLessThanOrEqual(vp.height)
        }
      })
    }
  })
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

test('the proof line counts merged PRs from the ledger and glosses the names', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('link', { name: '7 PRs merged' })).toBeVisible()
  const proof = page.locator('[data-hero-body] > p:nth-of-type(2)')
  await expect(proof).toContainText(
    'MarketLab, my stock-exchange simulator, rebuilds its exact state after a restart by',
  )
  await expect(proof).toContainText('Scout, my research agent,')
  await expect(proof).toContainText('into the open-source projects Twenty and Corsair, and')
  // Star counts belong to the Open source section, never the hero.
  await expect(page.locator('[aria-labelledby="hero-name"]')).not.toContainText('stars')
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
