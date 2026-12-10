import { expect, test } from '@playwright/test'

const route = '/work/marketlab'

test('the hero link lands on "Durable by replay", which links out to ADR 0004 and the replay page', async ({
  page,
}) => {
  await page.goto(`${route}#durable-by-replay`)
  const heading = page.locator('#durable-by-replay')
  await expect(heading).toHaveText('Durable by replay')
  await expect(heading).toBeInViewport()
  // The section runs from this heading to the next h2/h3.
  const hrefs = await page.evaluate(() => {
    const out: string[] = []
    let el = document.getElementById('durable-by-replay')?.nextElementSibling
    while (el && !/^H[23]$/.test(el.tagName)) {
      el.querySelectorAll('a[href]').forEach((a) => out.push(a.getAttribute('href') ?? ''))
      el = el.nextElementSibling
    }
    return out
  })
  expect(hrefs.some((h) => h.endsWith('/docs/adr/0004-command-log.md'))).toBe(true)
  expect(hrefs).toContain('https://marketlab-app.onrender.com/replay')
})

test('the TL;DR states what it is, the hard part and how to check it, with the wake note', async ({
  page,
}) => {
  await page.goto(route)
  const tldr = page.locator('[data-tldr]')
  await expect(tldr.locator('dt')).toHaveText(['What it is', 'The hard part', 'Check it', 'Links'])
  await expect(tldr.getByRole('link')).toHaveText(['Live demo', 'Verified replay', 'Repository'])
  await expect(tldr.locator('[data-demo-note]')).toContainText('about a minute')
  for (const box of await tldr
    .getByRole('link')
    .evaluateAll((as) => as.map((a) => a.getBoundingClientRect().height)))
    expect(box).toBeGreaterThanOrEqual(44)
})

test('every margin note has a number, a lead, and ends in its source', async ({ page }) => {
  await page.goto(route)
  const notes = page.locator('[data-note]')
  const count = await notes.count()
  expect(count).toBeGreaterThanOrEqual(10)
  for (let i = 0; i < count; i++) {
    const note = notes.nth(i)
    await expect(note.locator('[data-note-num]')).toHaveText(String(i + 1))
    await expect(note.locator('[data-note-lead]')).not.toBeEmpty()
    const source = note.locator('[data-note-source]')
    await expect(source).toHaveAttribute(
      'href',
      /^https:\/\/github\.com\/UditSinghChauhan\/MarketLab\//,
    )
    // The source is the note's last element.
    expect(
      await note.evaluate((n) => n.lastElementChild?.querySelector('[data-note-source]') !== null),
    ).toBe(true)
  }
  // Each reference points at its note and is described by it.
  const refs = page.locator('[data-note-ref]')
  await expect(refs).toHaveCount(count)
  for (let i = 0; i < count; i++) {
    await expect(refs.nth(i)).toHaveAttribute('aria-describedby', `note-${i + 1}`)
  }
})

test('from 1280 px the notes sit in the margin beside the text, never over it or each other', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto(route)
  const layout = await page.evaluate(() => {
    const text = [...document.querySelectorAll('[data-prose] p, [data-prose] li')]
      .filter((e) => !e.closest('[data-note]'))
      .map((e) => e.getBoundingClientRect())
    const notes = [...document.querySelectorAll('[data-note]')].map((e) =>
      e.getBoundingClientRect(),
    )
    const textRight = Math.max(...text.map((r) => r.right))
    return {
      textRight,
      notes: notes.map((r) => ({ left: r.left, right: r.right, top: r.top, bottom: r.bottom })),
      viewport: window.innerWidth,
    }
  })
  for (const n of layout.notes) {
    expect(n.left).toBeGreaterThanOrEqual(layout.textRight + 32) // a clear gap from the text column
    expect(n.right).toBeLessThanOrEqual(layout.viewport - 32) // inside the page gutter
  }
  const sorted = [...layout.notes].sort((a, b) => a.top - b.top)
  for (let i = 1; i < sorted.length; i++) {
    expect(sorted[i]!.top).toBeGreaterThanOrEqual(sorted[i - 1]!.bottom)
  }
})

test('on a phone the notes sit inline, inside the text column', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(route)
  const widths = await page.locator('[data-note]').evaluateAll((ns) =>
    ns.map((n) => {
      const r = n.getBoundingClientRect()
      return { left: r.left, right: r.right, float: getComputedStyle(n).float }
    }),
  )
  for (const w of widths) {
    expect(w.float).toBe('none')
    expect(w.left).toBeGreaterThanOrEqual(16)
    expect(w.right).toBeLessThanOrEqual(390 - 16)
  }
})

test('diagrams state their whole path, use one accent key node, and scroll in a focusable region on phones', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(route)
  const diagrams = page.locator('svg[data-diagram]')
  await expect(diagrams).toHaveCount(2)
  for (let i = 0; i < 2; i++) {
    const d = diagrams.nth(i)
    await expect(d).toHaveAttribute('role', 'img')
    expect((await d.locator('title').textContent())?.length ?? 0).toBeGreaterThan(80)
    await expect(d.locator('[data-diagram-key]')).toHaveCount(1)
    const region = d.locator('xpath=ancestor::*[@role="region"][1]')
    await expect(region).toHaveAttribute('tabindex', '0')
    await expect(region).toHaveAttribute('aria-label', /scrollable$/)
  }
})

test('local builds never contact the production demo (the wake ping is Vercel-only)', async ({
  page,
}) => {
  const external: string[] = []
  page.on('request', (r) => {
    if (r.url().includes('onrender.com')) external.push(r.url())
  })
  await page.goto(route)
  await page.waitForLoadState('networkidle')
  expect(external).toEqual([])
})
