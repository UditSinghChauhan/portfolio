import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { buildSourceDay } from '../../src/lib/site-day'
import { phoneWidths, routes, viewports } from './support/routes'

for (const [name, size] of Object.entries(viewports)) {
  test(`no element crosses the right edge at ${name} (${size.width}px)`, async ({ page }) => {
    await page.setViewportSize(size)
    for (const route of routes) {
      await page.goto(route)
      // overflow-x: clip hides overflow from scrollWidth, so measure every element.
      const over = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth
        return [...document.querySelectorAll('body *')]
          .filter((e) => !e.closest('pre, [data-scroll-x]'))
          .filter((e) => {
            const r = e.getBoundingClientRect()
            return r.width > 0 && r.right > vw + 0.5
          })
          .map((e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : ''))
      })
      expect(over, route).toEqual([])
    }
  })
}

// The gutter, not just the viewport edge: every element inside a page container must stay within
// [gutter, viewport - gutter]. Real mobile emulation, so no desktop scrollbar narrows the layout.
for (const width of phoneWidths) {
  test.describe(`phone ${width}px (isMobile, 3x)`, () => {
    test.use({
      viewport: { width, height: 740 },
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 3,
    })

    test(`every element keeps the side gutters at ${width}px`, async ({ page }) => {
      for (const route of routes) {
        await page.goto(route)
        const out = await page.evaluate(() => {
          const vw = document.documentElement.clientWidth
          const bad: string[] = []
          for (const box of document.querySelectorAll<HTMLElement>('.container-page')) {
            const s = getComputedStyle(box)
            const left = parseFloat(s.paddingLeft)
            const right = vw - parseFloat(s.paddingRight)
            for (const e of box.querySelectorAll('*')) {
              if (e.closest('pre, [data-scroll-x], .sr-only')) continue
              const r = e.getBoundingClientRect()
              if (r.width === 0 || r.height === 0) continue
              if (r.right > right + 0.5 || r.left < left - 0.5) {
                const label = (e.textContent ?? '').trim().slice(0, 24)
                bad.push(
                  `${e.tagName.toLowerCase()} "${label}" ${r.left.toFixed(1)}-${r.right.toFixed(1)}`,
                )
              }
            }
          }
          return { vw, bad }
        })
        expect(out.vw, 'layout width equals the device width').toBe(width)
        expect(out.bad, route).toEqual([])
      }
    })
  })
}

test('below 480 px the nav drops Resume and keeps Work, Open source and About', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 740 })
  await page.goto('/')
  const nav = page.getByRole('navigation', { name: 'Main' })
  for (const name of ['Work', 'Open source', 'About']) {
    await expect(nav.getByRole('link', { name, exact: true })).toBeVisible()
  }
  await expect(nav.getByRole('link', { name: 'Resume' })).toBeHidden()
  await page.setViewportSize({ width: 480, height: 740 })
  await expect(nav.getByRole('link', { name: 'Resume' })).toBeVisible()
})

test('the footer carries the contact block, then the colophon and last-updated line', async ({
  page,
}) => {
  await page.goto('/work')
  const footer = page.locator('footer')
  await expect(
    footer.getByRole('heading', { name: 'Open to work and collaboration' }),
  ).toBeVisible()
  for (const name of ['GitHub', 'LinkedIn', 'X', 'Resume', 'Colophon']) {
    await expect(footer.getByRole('link', { name, exact: true })).toBeVisible()
  }
  await expect(footer.getByRole('link', { name: 'uditsinghchauhan720@gmail.com' })).toHaveAttribute(
    'href',
    'mailto:uditsinghchauhan720@gmail.com',
  )
  await expect(footer.getByRole('button', { name: /Copy email address/ })).toBeVisible()
  await expect(footer).toContainText(
    'I own what I ship: every commit, through review, release, and whatever breaks after.',
  )
  // Derived, not typed: the newest of the content dates and the last commit's day (build day without git).
  const contentDays = [
    /updated:\s*'(\d{4}-\d{2}-\d{2})'/.exec(readFileSync('content/now.yml', 'utf8'))![1]!,
    (JSON.parse(readFileSync('content/oss.json', 'utf8')) as { checkedAt: string }).checkedAt,
  ]
  const expected = [...contentDays, buildSourceDay()].sort().at(-1)!
  await expect(footer.locator('[data-footer-updated] time')).toHaveAttribute('datetime', expected)
  expect(readFileSync('src/components/site-footer.tsx', 'utf8')).not.toMatch(/\d{4}-\d{2}-\d{2}/)
})

test('standalone controls are at least 44 x 44 px on a phone', async ({ page }) => {
  await page.setViewportSize(viewports.phone)
  for (const route of routes) {
    await page.goto(route)
    const small = await page.evaluate(() =>
      [...document.querySelectorAll('a, button')]
        .filter((e) => e.getClientRects().length)
        // Links inside a sentence are exempt (WCAG 2.5.8): their block holds more text than the link.
        // A figure caption is such a sentence; a link alone in a table cell is not, so it gets 44 px.
        .filter((e) => {
          const block = e.closest('p, li, dd, h1, h2, h3, figcaption')
          const own = e.textContent?.trim().length ?? 0
          return !(block && (block.textContent?.trim().length ?? 0) > own + 3)
        })
        .filter((e) => !e.matches('a[href="#main"]'))
        .map((e) => ({ e, r: e.getBoundingClientRect() }))
        .filter(({ r }) => r.width < 44 || r.height < 44)
        .map(
          ({ e, r }) =>
            `${e.textContent?.trim() || e.getAttribute('aria-label')} ${Math.round(r.width)}x${Math.round(r.height)}`,
        ),
    )
    expect(small, route).toEqual([])
  }
})

test('the skip link is the first tab stop and moves focus to main', async ({ page }) => {
  await page.goto('/work')
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Skip to content' })
  await expect(skip).toBeFocused()
  await expect(skip).toBeInViewport()
  await page.keyboard.press('Enter')
  await expect(page.locator('main')).toBeFocused()
})

test('focus ring is a 2 px accent outline offset by 2 px', async ({ page }) => {
  await page.setViewportSize(viewports.desktop)
  await page.goto('/')
  await page.keyboard.press('Tab') // skip link
  await page.keyboard.press('Tab') // wordmark
  const ring = await page.evaluate(() => {
    const s = getComputedStyle(document.activeElement as Element)
    return {
      width: s.outlineWidth,
      offset: s.outlineOffset,
      style: s.outlineStyle,
      color: s.outlineColor,
    }
  })
  const accent = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--accent').trim(),
  )
  expect(ring.width).toBe('2px')
  expect(ring.offset).toBe('2px')
  expect(ring.style).toBe('solid')
  const hex = ring.color
    .match(/\d+/g)!
    .slice(0, 3)
    .map((n) => Number(n).toString(16).padStart(2, '0'))
    .join('')
  expect(`#${hex}`).toBe(accent.toLowerCase())
})
