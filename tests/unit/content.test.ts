import { execFileSync } from 'node:child_process'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { bentoSpan } from '@/lib/bento'
import { commitDay } from '@/lib/site-day'
import {
  allProjects,
  contributionMark,
  displayTitle,
  featuredProjects,
  latestDay,
  mergedPrCount,
  ossEntries,
  ossProjects,
  site,
  starsLabel,
} from '@/lib/content'

describe('last-updated day', () => {
  it('takes the newest valid day and skips unset or malformed ones', () => {
    expect(latestDay('2026-11-30', undefined, '2026-12-07', 'Dec 9')).toBe('2026-12-07')
    expect(() => latestDay(undefined)).toThrow()
  })
  it('reads the last commit day from git', () => {
    const git = execFileSync('git', ['log', '-1', '--format=%cs'], { encoding: 'utf8' }).trim()
    expect(commitDay()).toBe(git)
  })
  it('returns null outside a git checkout, so the build day is used', () => {
    const empty = mkdtempSync(join(tmpdir(), 'no-git-'))
    expect(commitDay(empty)).toBeNull()
  })
})

describe('starsLabel', () => {
  it('rounds down to thousands, so it never overstates', () => {
    expect(starsLabel(61_999)).toBe('61k')
    expect(starsLabel(1_000)).toBe('1k')
    expect(starsLabel(999)).toBe('999')
  })
  it('reads the counts from the ledger data', () => {
    expect(ossProjects.Twenty.repo).toBe('twentyhq/twenty')
    expect(ossProjects.Corsair.repo).toBe('corsairdev/corsair')
  })
})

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

  it('lays the featured cards out as a bento: 7 + 5, then 5 + 7, an odd card out full width', () => {
    const spans = (n: number) => Array.from({ length: n }, (_, i) => bentoSpan(i, n))
    expect(spans(4)).toEqual(['wide', 'narrow', 'narrow', 'wide'])
    expect(spans(3)).toEqual(['wide', 'narrow', 'full'])
    expect(spans(1)).toEqual(['full'])
    // Each row of two adds up to the 12-column grid.
    expect(spans(featuredProjects.length).filter((s) => s === 'full').length).toBeLessThanOrEqual(1)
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
      // Running prose: a count under ten is a word, so the Twenty advisory reads "one of three" (DESIGN.md).
      expect(a.credit).toMatch(
        /^one of (?:two|three|four|five|six|seven|eight|nine|[1-9]\d+) credited reporters$/,
      )
    }
    expect(advisories.find((a) => a.ghsa === 'GHSA-9pfj-h2fx-29hg')?.credit).toBe(
      'one of three credited reporters',
    )
  })

  it('groups thousands in titles taken from GitHub as written ("1000 saved")', () => {
    const issue = ossEntries.find((e) => e.id === 'twenty-issue-28329')
    expect(issue?.title).toContain('(e.g. 1,000 saved as 100)')
  })

  it('never lists an issue that one of the owner’s own PRs closed (no double counting)', () => {
    const closedByOwnPr = new Set(
      ossEntries.flatMap((e) => (e.closes ?? []).map((c) => `${e.project}#${c.number}`)),
    )
    const issueRows = ossEntries.filter((e) => e.kind === 'issue')
    for (const i of issueRows) expect(closedByOwnPr.has(`${i.project}#${i.number}`)).toBe(false)
  })

  it('labels own-issue fixes: bugs "Found & fixed" (accent), proposals "Proposed & built" (ink-2)', () => {
    const byId = (id: string) => {
      const e = ossEntries.find((x) => x.id === id)
      if (!e) throw new Error(`missing ${id}`)
      return contributionMark(e)
    }
    expect(byId('twenty-pr-27310')).toEqual({
      label: 'Found & fixed',
      tone: 'accent',
      issue: 27133,
    })
    expect(byId('twenty-pr-28821')).toMatchObject({ label: 'Found & fixed', tone: 'accent' })
    expect(byId('corsair-pr-2240')).toEqual({
      label: 'Proposed & built',
      tone: 'ink-2',
      issue: 2239,
    })
    expect(byId('corsair-pr-2224')).toMatchObject({ label: 'Proposed & built', issue: 2222 })
    // Closes someone else's issue: no mark.
    expect(byId('twenty-pr-26892')).toBeNull()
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
