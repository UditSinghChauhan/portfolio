import { test } from '@playwright/test'

// Review screenshots, not assertions: each run attaches full-page captures of the key pages at the
// two reference widths in both themes (DESIGN.md, Light and dark), so every pull request's CI
// report carries the visuals a reviewer needs. Reduced motion keeps scroll reveals out of the frame.
const pages = ['/', '/work'] as const
const widths = [
  ['desktop', { width: 1440, height: 900 }],
  ['phone', { width: 390, height: 844 }],
] as const

for (const path of pages) {
  for (const [label, size] of widths) {
    for (const scheme of ['light', 'dark'] as const) {
      test(`screenshot ${path} ${label} ${scheme}`, async ({ page }, testInfo) => {
        await page.setViewportSize(size)
        await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' })
        await page.goto(path)
        await page.evaluate(() => document.fonts.ready)
        const name = `${path === '/' ? 'home' : path.slice(1)}-${label}-${scheme}.png`
        await testInfo.attach(name, {
          body: await page.screenshot({ fullPage: true }),
          contentType: 'image/png',
        })
      })
    }
  }
}
