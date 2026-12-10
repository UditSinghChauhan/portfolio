import { readdirSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { routes } from './support/routes'

// Site-wide line-break rules (DESIGN.md, Typography; src/lib/typography.ts), checked on the rendered
// text so content files, MDX and components are all covered: a number never breaks from the word after
// it, a short article never breaks from the link it introduces, and counts of 1,000 or more are grouped.
test('numbers stay with their word and articles with their link, and counts are grouped, on every page', async ({
  page,
}) => {
  const projectPages = readdirSync('content/projects').map(
    (f) => `/work/${f.replace(/\.mdx$/, '')}`,
  )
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
            if (c.matches('pre, code, script, style, .sr-only, [aria-hidden="true"]')) continue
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
