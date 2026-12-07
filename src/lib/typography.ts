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

/** "a credited" -> "a credited": a short article never ends a line before the word it introduces. */
export function tieLeadingArticle(text: string): string {
  return text.replace(/^(a|an|A|An) /, `$1${NBSP}`)
}

/** "..., and a " -> "..., and a ": the article before a link stays with the link. */
export function tieTrailingArticle(text: string): string {
  return text.replace(/(?<!\p{L})(a|an|A|An) $/u, `$1${NBSP}`)
}
