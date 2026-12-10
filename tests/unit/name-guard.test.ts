import { readdirSync, readFileSync, statSync } from 'node:fs'
import { extname, join } from 'node:path'
import { describe, expect, it } from 'vitest'

// The site name is "Udit Singh" everywhere (DESIGN.md). The surname may appear only inside the GitHub
// handle (UditSinghChauhan, in URLs) and the lower-case email address, so the guard matches it as a word.
const roots = ['src', 'content', 'public']
const textExt = new Set(['.ts', '.tsx', '.css', '.md', '.mdx', '.yml', '.json', '.svg', '.txt'])

function* files(dir: string): Generator<string> {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) yield* files(path)
    else if (textExt.has(extname(name))) yield path
  }
}

describe('name guard', () => {
  it('never uses the surname "Chauhan" in site source or content', () => {
    const hits = roots.flatMap((root) =>
      [...files(root)].filter((f) => /\bChauhan\b/.test(readFileSync(f, 'utf8'))),
    )
    expect(hits).toEqual([])
  })
})
