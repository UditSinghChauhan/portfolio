import { expect, test } from '@playwright/test'
import { routes, viewports } from './support/routes'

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

test('standalone controls are at least 44 x 44 px on a phone', async ({ page }) => {
  await page.setViewportSize(viewports.phone)
  for (const route of routes) {
    await page.goto(route)
    const small = await page.evaluate(() =>
      [...document.querySelectorAll('a, button')]
        .filter((e) => e.getClientRects().length)
        // Links inside a sentence are exempt (WCAG 2.5.8): their block holds more text than the link.
        .filter((e) => {
          const block = e.closest('p, li, dd, h1, h2, h3')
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
