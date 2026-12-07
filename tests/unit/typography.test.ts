import { describe, expect, it } from 'vitest'
import { proofLine, proofText } from '@/lib/proof-line'
import { rehypeTie } from '@/lib/rehype-tie'
import { formatDay } from '@/lib/format'
import { NBSP, tie } from '@/lib/typography'

const show = (s: string) => s.replaceAll(NBSP, '~')

describe('the proof line', () => {
  it('is the approved string, with no-break spaces in "7 PRs" and "a credited"', () => {
    expect(show(proofText(proofLine(7)))).toBe(
      'MarketLab, my stock-exchange simulator, rebuilds its exact state after a restart by ' +
        'replaying its command log. Scout, my research agent, publishes only claims that cite what ' +
        'it retrieved. 7~PRs merged into the open-source projects Twenty and Corsair, and ' +
        'a~credited security advisory in Twenty.',
    )
  })
  it('puts the ties inside the links, where the line breaks', () => {
    const links = proofLine(7).filter((p) => typeof p !== 'string')
    expect(links.map((l) => show(l.text))).toEqual([
      'replaying its command log',
      'publishes only claims that cite what it retrieved',
      '7~PRs merged',
      'a~credited security advisory in Twenty',
    ])
  })
})

describe('tie', () => {
  it.each([
    [
      '12 recorded development runs, 23 claims flagged, 8 withheld',
      '12~recorded development runs, 23~claims flagged, 8~withheld',
    ],
    ['one of 3 credited reporters', 'one of 3~credited reporters'],
    ['with ADR 0004 and the replay page', 'with ADR~0004 and the replay page'],
    ['Corsair PR #2240 adds', 'Corsair PR~#2240 adds'],
    ['30 November 2026', '30~November 2026'],
    ['full-time roles from 2027 onwards', 'full-time roles from 2027 onwards'],
    ['e.g. 1000 saved as 100', 'e.g. 1000~saved as 100'],
    [
      'GHSA-9pfj-h2fx-29hg is fixed in twenty-server 2.48.0 today',
      'GHSA-9pfj-h2fx-29hg is fixed in twenty-server 2.48.0~today',
    ],
  ])('%s', (input, expected) => {
    expect(show(tie(input))).toBe(expected)
  })
  it('is idempotent', () => {
    const once = tie('7 PRs and ADR 0004 on 30 November')
    expect(tie(once)).toBe(once)
  })
  it('ties the day to its month in formatted dates', () => {
    expect(show(formatDay('2026-12-07'))).toBe('7~December 2026')
  })
})

describe('rehypeTie', () => {
  const text = (value: string) => ({ type: 'text', value })
  const el = (tagName: string, children: unknown[]) => ({ type: 'element', tagName, children })
  it('ties numbers in text, articles at link edges, and leaves code alone', () => {
    const tree = el('root', [
      el('p', [
        text('Read a '),
        el('a', [text('write-ahead log')]),
        text(' and '),
        el('a', [text('a credited advisory')]),
        text(' from 12 runs.'),
      ]),
      el('pre', [el('code', [text('const runs = 12 runs')])]),
    ])
    rehypeTie()(tree as never)
    const flat = JSON.stringify(tree).replaceAll('\\u00a0', '~').replaceAll(NBSP, '~')
    expect(flat).toContain('"Read a~"')
    expect(flat).toContain('"a~credited advisory"')
    expect(flat).toContain('" from 12~runs."')
    expect(flat).toContain('"const runs = 12 runs"')
  })
})
