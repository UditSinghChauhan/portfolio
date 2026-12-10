import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { findTodos } from '../../scripts/check-published.mjs'
import { allProjects, draftsShown, getProject, hasPage, workPathLive } from '@/lib/content'

describe('drafts', () => {
  it('are shown everywhere except Vercel production', () => {
    expect(draftsShown('production')).toBe(false)
    expect(draftsShown('preview')).toBe(true)
    expect(draftsShown('development')).toBe(true)
    expect(draftsShown(undefined)).toBe(true)
  })

  it('have no page in a production build; published projects always do', () => {
    expect(hasPage({ draft: true }, false)).toBe(false)
    expect(hasPage({ draft: false }, false)).toBe(true)
    expect(hasPage({ draft: true }, true)).toBe(true)
  })

  it('keeps MarketLab a draft until its TODO(content) lines are answered', () => {
    expect(getProject('marketlab')?.draft).toBe(true)
  })

  it('in this (non-production) build, every project has a page and every work link is live', () => {
    expect(allProjects.every((p) => getProject(p.slug))).toBe(true)
    expect(workPathLive('/work/marketlab#durable-by-replay')).toBe(true)
    expect(workPathLive('/work/no-such-project')).toBe(false)
    expect(workPathLive('/oss#merged')).toBe(true)
  })
})

describe('the production TODO(content) guard', () => {
  let dir: string | undefined
  afterEach(() => {
    if (dir) rmSync(dir, { recursive: true, force: true })
  })

  it('finds the marker in prerendered HTML, page by page, and nothing else', () => {
    dir = mkdtempSync(join(tmpdir(), 'check-published-'))
    mkdirSync(join(dir, 'work'))
    writeFileSync(join(dir, 'about.html'), '<p>TODO(content): short bio and education wording.</p>')
    writeFileSync(join(dir, 'oss.html'), '<p>Merged pull requests</p>')
    writeFileSync(join(dir, 'work', 'scout.html'), '<p>TODO(content): case study</p>')
    writeFileSync(join(dir, 'about.rsc'), 'TODO(content) in a payload, not a page')

    expect(findTodos(dir)).toEqual([
      { file: 'about.html', snippets: ['TODO(content): short bio and education wording.'] },
      { file: join('work', 'scout.html'), snippets: ['TODO(content): case study'] },
    ])
  })
})
