import { NBSP } from './typography'

export type ProofPart = string | { href: string; text: string }

/**
 * The hero's proof line (DESIGN.md, Signature), as text and on-site links. No-break spaces keep the
 * count with its noun ("7 PRs") and the article with its link ("a credited"), so neither is left at a
 * line end on a phone.
 */
export function proofLine(mergedPrs: number): ProofPart[] {
  return [
    'MarketLab, my stock-exchange simulator, rebuilds its exact state after a restart by ',
    { href: '/work/marketlab#durable-by-replay', text: 'replaying its command log' },
    '. Scout, my research agent, ',
    { href: '/work/scout#results', text: 'publishes only claims that cite what it retrieved' },
    '. ',
    { href: '/oss#merged', text: `${mergedPrs}${NBSP}PRs merged` },
    ' into the open-source projects Twenty and Corsair, and ',
    { href: '/oss#security', text: `a${NBSP}credited security advisory in Twenty` },
    '.',
  ]
}

/** The line as plain text, as a reader (or a screen reader) gets it. */
export const proofText = (parts: ProofPart[]) =>
  parts.map((p) => (typeof p === 'string' ? p : p.text)).join('')
