import { describe, expect, it } from 'vitest'
import { proofLine, proofText } from '@/lib/proof-line'
import { rehypeTie } from '@/lib/rehype-tie'
import { formatDay } from '@/lib/format'
import { NBSP, countWord, groupThousands, tie, typeset } from '@/lib/typography'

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

describe('groupThousands', () => {
  it.each([
    ['e.g. 1000 saved as 100', 'e.g. 1,000 saved as 100'],
    ['about 700000 commands a second', 'about 700,000 commands a second'],
    ['refused work for 1423 ms.', 'refused work for 1,423 ms.'],
    ['seq 870 and 6000 ticks', 'seq 870 and 6,000 ticks'],
  ])('groups %s', (input, expected) => {
    expect(groupThousands(input)).toBe(expected)
  })
  it.each([
    'full-time roles from 2027 onwards',
    'with ADR 0004 and ADR 0009',
    'Corsair PR #2240 and PR 2224, Issue 2716',
    'GHSA-9pfj-h2fx-29hg is fixed in twenty-server 2.48.0',
    'at 8eda976 and a72c3ea',
    'measured at 1440×790 and 1366x650',
    'a 2.1 GHz core, 1.17 million commands, 23:34:42.745',
    'already 1,000 saved',
    'https://example.com/pull/1993',
  ])('leaves %s alone', (input) => {
    expect(groupThousands(input)).toBe(input)
  })
  it('runs before the ties, so a grouped count still keeps its word', () => {
    expect(show(typeset('e.g. 1000 saved as 100'))).toBe('e.g. 1,000~saved as 100')
  })
})

describe('countWord', () => {
  it.each([
    [0, 'zero'],
    [3, 'three'],
    [7, 'seven'],
    [9, 'nine'],
    [10, '10'],
    [12, '12'],
  ])('%i -> %s', (n, word) => {
    expect(countWord(n)).toBe(word)
  })
})

// The pass only ever turns a space into a no-break space or adds a thousands comma: decimals, commas and
// other punctuation come out exactly as they went in.
describe('typeset leaves decimals and punctuation alone', () => {
  it.each([
    ['about 1.17 million engine commands', 'about 1.17~million engine commands'],
    ['0.5 s, against 46–55 s', '0.5~s, against 46–55~s'],
    ['p50 6 ms, so about 150 user commands', 'p50 6~ms, so about 150~user commands'],
    ['a fee of ₹0.10 per order', 'a fee of ₹0.10~per order'],
    ['₹0.10', '₹0.10'],
    ['after 24 hours, the snapshot', 'after 24~hours, the snapshot'],
    ['163–165 ms, three runs', '163–165~ms, three runs'],
    ['Matching alone, bot order flow; then 6 s.', 'Matching alone, bot order flow; then 6~s.'],
  ])('%s', (input, expected) => {
    const out = typeset(input)
    expect(show(out)).toBe(expected)
    // Same text once no-break spaces are read as spaces: nothing inserted, nothing moved.
    expect(out.replaceAll(NBSP, ' ')).toBe(input)
    expect(out).not.toMatch(/[  ],|\d[  ]\.[  ]\d/)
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
