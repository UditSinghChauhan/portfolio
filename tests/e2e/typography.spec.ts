import { readdirSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { routes } from './support/routes'

// Site-wide line-break rules (DESIGN.md, Typography; src/lib/typography.ts), checked on the rendered
// text so content files, MDX and components are all covered: a number never breaks from the word after
// it, a short article never breaks from the link it introduces, and counts of 1,000 or more are grouped.
const projectPages = readdirSync('content/projects').map((f) => `/work/${f.replace(/\.mdx$/, '')}`)

test('numbers stay with their word and articles with their link, counts are grouped, and punctuation is never spaced, on every page', async ({
  page,
}) => {
  const found: string[] = []
  for (const route of new Set([...routes, ...projectPages])) {
    await page.goto(route)
    const hits = await page.evaluate(() => {
      const LINK = '⟦' // marks where a link's text starts
      let text = ''
      const walk = (node: Node) => {
        for (const c of node.childNodes) {
          if (c.nodeType === Node.TEXT_NODE) {
            text += (c as Text).data
          } else if (c instanceof HTMLElement) {
            // Code is not checked, but it holds its place ("a `Retry-After`, finishes" is not "a , finishes").
            if (c.matches('pre, code')) {
              text += '¤'
              continue
            }
            if (c.matches('script, style, .sr-only, [aria-hidden="true"]')) continue
            const block = !getComputedStyle(c).display.startsWith('inline')
            if (block) text += '\n'
            if (c.tagName === 'A') text += LINK
            walk(c)
            if (block) text += '\n'
          }
        }
      }
      walk(document.body)
      const rules = [
        // Not a year; not part of an id or a version; not a number a label already holds (ADR 0004).
        /(?<![\p{L}\d.,# -])(?!(?:19|20)\d\d(?!\d))\d[\d,.]*%? (?=⟦?\p{L})/gu,
        /(?<!\p{L})(?:a|an|A|An) ⟦/gu,
        /⟦(?:a|an|A|An) /gu,
        // A count of 1,000 or more without separators ("1000 saved"); the same exclusions as
        // groupThousands in src/lib/typography.ts.
        /(?<![\p{L}\p{N}.,#:/@_-])(?<!\b(?:[A-Z]{2,}|Issue|PR)[  ]#?)(?!0|(?:19|20)\d\d(?!\d))\d{4,}(?![\p{N}\p{L}_×-]|[.,:]\d)/gu,
        // Punctuation is never pushed apart: no space before a comma, no split decimal ("1 . 17").
        /[  ],/gu,
        /\d[  ]\.[  ]\d/gu,
      ]
      return rules.flatMap((re) =>
        [...text.matchAll(re)].map((m) =>
          text.slice(Math.max(0, m.index - 20), m.index + 25).replace(/\s+/g, ' '),
        ),
      )
    })
    found.push(...hits.map((h) => `${route}: ${h}`))
  }
  expect(found).toEqual([])
})

// The text can be right and still look spaced: this face's tabular figures (tnum) give commas and full
// stops a figure's width, so "1.17 million" reads "1 . 17" and "alone, bot" reads "alone , bot". Tabular
// figures are for columns of times and counts only, never on text with a comma or a sentence full stop.
test('tabular figures never set prose punctuation, on every page', async ({ page }) => {
  const found: string[] = []
  for (const route of new Set([...routes, ...projectPages])) {
    await page.goto(route)
    const hits = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('body *')]
        .filter((el) => getComputedStyle(el).fontVariantNumeric.includes('tabular-nums'))
        .flatMap((el) =>
          [...el.childNodes]
            .filter((c): c is Text => c.nodeType === Node.TEXT_NODE)
            .map((c) => c.data)
            // A comma, a full stop that is not a decimal point, or a decimal measure in a sentence
            // ("1.17 million"). A bare time or figure ("About 23:34:48.6") is what tnum is for.
            .filter((t) => /,|(?<!\d)\.|\.(?!\d)|\d\.\d+[ \u00A0]\p{L}/u.test(t)),
        ),
    )
    found.push(...hits.map((h) => `${route}: ${h.trim()}`))
  }
  expect(found).toEqual([])
})
