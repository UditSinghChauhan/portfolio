/**
 * Line-break rules (DESIGN.md, Typography): a number never ends a line apart from the word it counts, and
 * a label stays with its number ("ADR 0004", "PR #2240"). Years are left alone ("from 2027" may break
 * before the year). Short articles before links are tied where the link is built (the hero, rehype-tie).
 */
export const NBSP = ' '

// A label (an acronym or PR/Issue) followed by its number: "ADR 0004", "PR #2240".
const labelNumber = /\b([A-Z]{2,}|Issue) (#?\d)/g
// A number and the word after it: "7 PRs", "30 November", "12 recorded". Not a year, not part of an id,
// not a number that a label already holds.
const numberWord =
  /(?<![\p{L}\d.,# -])(?<!\b[A-Z]{2,} #?)(?!(?:19|20)\d\d(?!\d))(\d[\d,.]*%?) (?=\p{L})/gu

/** Replaces the breakable spaces covered by the rules above with no-break spaces. Idempotent. */
export function tie(text: string): string {
  return text.replace(labelNumber, `$1${NBSP}$2`).replace(numberWord, `$1${NBSP}`)
}

// A count of 1,000 or more written without separators: "1000 saved". Not a year, not a number with a
// leading zero ("0004"), not one a label holds ("ADR 0004", "PR 2240", "#27133"), and not part of an id,
// a version, a time, a decimal or a dimension ("2.48.0", "8eda976", "1440×790").
const ungrouped =
  /(?<![\p{L}\p{N}.,#:/@_-])(?<!\b(?:[A-Z]{2,}|Issue|PR)[  ]#?)(?!0|(?:19|20)\d\d(?!\d))(\d{4,})(?![\p{N}\p{L}_×-]|[.,:]\d)/gu

/** "1000 saved" -> "1,000 saved": thousands separators in counts, wherever the text came from. Idempotent. */
export function groupThousands(text: string): string {
  return text.replace(ungrouped, (n) => n.replace(/\B(?=(\d{3})+(?!\d))/g, ','))
}

/** Every display rule for a content string: grouped counts, then the line-break ties. */
export function typeset(text: string): string {
  return tie(groupThousands(text))
}

const smallCounts = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']

/** A count in running prose: spelled out under ten ("seven pull requests"), digits from 10. */
export function countWord(n: number): string {
  return Number.isInteger(n) && n >= 0 && n < 10 ? smallCounts[n]! : String(n)
}

/** "a credited" -> "a credited": a short article never ends a line before the word it introduces. */
export function tieLeadingArticle(text: string): string {
  return text.replace(/^(a|an|A|An) /, `$1${NBSP}`)
}

/** "..., and a " -> "..., and a ": the article before a link stays with the link. */
export function tieTrailingArticle(text: string): string {
  return text.replace(/(?<!\p{L})(a|an|A|An) $/u, `$1${NBSP}`)
}
