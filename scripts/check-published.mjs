// Production guard: no page a production build publishes may still say "TODO(content)".
//
// Runs after `next build` (see "build" in package.json) and reads what was actually prerendered, so content
// files, MDX, page components and metadata are all covered. Drafts are already left out of production builds
// (src/lib/content.ts), so a TODO inside a draft case study never trips it; one on a published page does.
// In any other build (local, CI, Vercel previews, where drafts are shown on purpose) it only reports.

import { readFileSync, readdirSync } from 'node:fs'
import { join, relative } from 'node:path'
import { pathToFileURL } from 'node:url'

export const MARKER = 'TODO(content)'

/** Every prerendered HTML file under dir, with the lines of visible text that carry the marker. */
export function findTodos(dir) {
  const hits = []
  const walk = (d) => {
    for (const entry of readdirSync(d, { withFileTypes: true })) {
      const path = join(d, entry.name)
      if (entry.isDirectory()) walk(path)
      else if (entry.name.endsWith('.html')) {
        const html = readFileSync(path, 'utf8')
        if (!html.includes(MARKER)) continue
        const snippets = [...html.matchAll(/TODO\(content\)[^<"\\]{0,80}/g)].map((m) => m[0])
        hits.push({ file: relative(dir, path), snippets: [...new Set(snippets)] })
      }
    }
  }
  walk(dir)
  return hits.sort((a, b) => a.file.localeCompare(b.file))
}

function main() {
  const dir = join(process.env.NEXT_DIST_DIR || '.next', 'server', 'app')
  const production = process.env.VERCEL_ENV === 'production'
  const hits = findTodos(dir)
  if (hits.length === 0) {
    console.log(`check-published: no ${MARKER} in ${dir}`)
    return
  }
  const lines = hits.flatMap((h) => [`  ${h.file}`, ...h.snippets.map((s) => `    ${s}`)])
  if (production) {
    console.error(`check-published: ${hits.length} published page(s) still contain ${MARKER}:`)
    console.error(lines.join('\n'))
    console.error('Answer them, or mark the project draft: true, before this deploys.')
    process.exit(1)
  }
  console.log(
    `check-published: ${hits.length} page(s) contain ${MARKER}; not a production build, so reporting only.`,
  )
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main()
