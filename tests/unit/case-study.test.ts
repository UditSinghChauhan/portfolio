import { describe, expect, it } from 'vitest'
import { slugify } from '@/components/case-study/prose'
import { allProjects, getProject } from '@/lib/content'
import { isWakeAllowed, wakeHosts } from '@/lib/wake'

describe('case studies', () => {
  it('wake only hosts the CSP allows (connect-src, src/lib/wake.ts)', () => {
    for (const p of allProjects.filter((x) => x.wake)) {
      expect(isWakeAllowed(p.wake!), `${p.slug}: ${p.wake}`).toBe(true)
    }
    expect(isWakeAllowed('https://example.com/api/health')).toBe(false)
    expect(wakeHosts).toContain('https://marketlab-app.onrender.com')
  })

  it('MarketLab has its TL;DR, the honest wake note, and links in order', () => {
    const p = getProject('marketlab')!
    expect(p.tldr).toBeDefined()
    expect(p.demoNote).toMatch(/about a minute/)
    expect(p.links.map((l) => l.label)).toEqual(['Verified replay'])
  })

  it('pins every MarketLab source file link to a commit, never to a moving branch', () => {
    const body = getProject('marketlab')!.body
    const fileLinks = [
      ...body.matchAll(/github\.com\/UditSinghChauhan\/MarketLab\/blob\/([^/"\\]+)\//g),
    ]
    expect(fileLinks.length).toBeGreaterThan(10)
    for (const [, ref] of fileLinks) expect(ref).toMatch(/^[0-9a-f]{7,40}$/)
  })

  it('gives headings the ids the home page links to', () => {
    expect(slugify('Durable by replay')).toBe('durable-by-replay')
    expect(slugify('Durable\u00A0by replay')).toBe('durable-by-replay')
    expect(slugify('At most once per order id')).toBe('at-most-once-per-order-id')
  })
})
