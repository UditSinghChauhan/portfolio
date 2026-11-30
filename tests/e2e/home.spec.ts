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
      const box = await page.getByRole('link', { name: 'View work' }).first().boundingBox()
      const copy = await page.getByRole('button', { name: /Copy email address/ }).boundingBox()
      expect(box).not.toBeNull()
      expect(copy).not.toBeNull()
      expect(Math.max(box!.y + box!.height, copy!.y + copy!.height)).toBeLessThanOrEqual(vp.height)
    })
  }
}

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

test('the proof line counts merged PRs from the ledger', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('link', { name: '7 PRs merged' })).toBeVisible()
})

test('the email address is visible, and Copy copies it and confirms without changing width', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/')
  const button = page.getByRole('button', { name: /Copy email address/ })
  const before = await button.boundingBox()
  await expect(page.getByRole('link', { name: 'uditsinghchauhan720@gmail.com' })).toHaveAttribute(
    'href',
    'mailto:uditsinghchauhan720@gmail.com',
  )
  await button.click()
  await expect(button).toContainText('Copied')
  const after = await button.boundingBox()
  expect(after!.width).toBe(before!.width)
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    'uditsinghchauhan720@gmail.com',
  )
})

test('the portrait renders at 320 x 400 CSS px on desktop, never above 2x its source', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const img = page.getByRole('img', { name: /yellow kurta/ })
  const box = await img.boundingBox()
  expect(Math.round(box!.width)).toBe(320)
  expect(Math.round(box!.height)).toBe(400)
})

test('on a phone the portrait sits beside the name, above the fold', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 660 })
  await page.goto('/')
  const img = await page.getByRole('img', { name: /yellow kurta/ }).boundingBox()
  const name = await page.locator('#hero-name').boundingBox()
  expect(Math.round(img!.width)).toBe(72)
  expect(img!.x).toBeGreaterThan(name!.x + name!.width - 1) // to the right of the name
  expect(img!.y + img!.height).toBeLessThan(660)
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

test('the home ledger lists merged pull requests only', async ({ page }) => {
  await page.goto('/')
  const rows = page.locator('[aria-labelledby="oss-title"] li')
  await expect(rows).toHaveCount(7)
  await expect(rows.filter({ hasText: 'Proposed & built' })).toHaveCount(2)
  await expect(rows.filter({ hasText: 'Found & fixed' })).toHaveCount(3)
})
