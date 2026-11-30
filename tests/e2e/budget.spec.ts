import { gzipSync } from 'node:zlib'
import { expect, test } from '@playwright/test'
import baseline from './budget.baseline.json' with { type: 'json' }
import { routes } from './support/routes'

const OWN_JS_BUDGET = 25 * 1024 // gz bytes of client JS beyond the framework baseline
const CSS_BUDGET = 25 * 1024 // gz bytes of CSS, total

for (const route of routes) {
  test(`budget: ${route} stays within 25 KB gz of own JS and 25 KB gz of CSS`, async ({
    page,
    request,
  }) => {
    const assets = new Map<string, 'script' | 'stylesheet'>()
    page.on('request', (r) => {
      const t = r.resourceType()
      if (t === 'script' || t === 'stylesheet') assets.set(r.url(), t)
    })
    await page.goto(route)
    await page.waitForLoadState('networkidle')

    let js = 0
    let css = 0
    for (const [url, type] of assets) {
      const body = await (await request.get(url)).body()
      const gz = gzipSync(body).length // default level, as in the baseline measurement
      if (type === 'script') js += gz
      else css += gz
    }
    const ownJs = js - baseline.frameworkJsGz
    test.info().annotations.push({
      type: 'budget',
      description: `${route}: total JS ${js} B gz, own JS ${ownJs} B gz, CSS ${css} B gz`,
    })
    expect(ownJs).toBeLessThanOrEqual(OWN_JS_BUDGET)
    expect(css).toBeLessThanOrEqual(CSS_BUDGET)
  })
}
