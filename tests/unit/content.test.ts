import { describe, expect, it } from 'vitest'
import {
  allProjects,
  displayTitle,
  featuredProjects,
  mergedPrCount,
  ossEntries,
  site,
} from '@/lib/content'

describe('site', () => {
  it('uses the decided name', () => {
    expect(site.name).toBe('Udit Singh')
  })
})

describe('projects', () => {
  it('features MarketLab, Scout, CareerRadar and Bridge, in that order', () => {
    expect(featuredProjects.map((p) => p.slug)).toEqual([
      'marketlab',
      'scout',
      'careerradar',
      'bridge',
    ])
  })

  it('has unique slugs', () => {
    const slugs = allProjects.map((p) => p.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })
})

describe('oss ledger', () => {
  it('counts merged PRs in Twenty and Corsair from the ledger (proof line)', () => {
    expect(mergedPrCount(['Twenty', 'Corsair'])).toBe(7)
  })

  it('lists only published advisories, each with a credit line', () => {
    const advisories = ossEntries.filter((e) => e.kind === 'advisory')
    expect(advisories.length).toBeGreaterThan(0)
    for (const a of advisories) {
      expect(a.status).toBe('published')
      expect(a.credit).toMatch(/^one of \d+ credited reporters$/)
    }
  })

  it('never lists an issue that one of the owner’s own PRs closed (no double counting)', () => {
    const closedByOwnPr = new Set(
      ossEntries.flatMap((e) => (e.closes ?? []).map((c) => `${e.project}#${c.number}`)),
    )
    const issueRows = ossEntries.filter((e) => e.kind === 'issue')
    for (const i of issueRows) expect(closedByOwnPr.has(`${i.project}#${i.number}`)).toBe(false)
  })

  it('excludes the Forage job-simulation repository', () => {
    expect(ossEntries.some((e) => e.url.includes('CommBank'))).toBe(false)
  })
})

describe('displayTitle', () => {
  it('strips a conventional-commit prefix and capitalises', () => {
    expect(displayTitle('fix(mcp): mark database read tools read-only in direct mode')).toBe(
      'Mark database read tools read-only in direct mode',
    )
    expect(displayTitle('feat: support configurable Microsoft OAuth tenant')).toBe(
      'Support configurable Microsoft OAuth tenant',
    )
  })

  it('keeps identifiers and non-conventional scopes as written', () => {
    expect(displayTitle('isEmptyArray filter ignores its value')).toBe(
      'isEmptyArray filter ignores its value',
    )
    expect(displayTitle('db: `upsertByEntityId` replaces the stored row')).toBe(
      'db: `upsertByEntityId` replaces the stored row',
    )
  })
})
