import { now, oss, projects, site } from '#site/content'

export { now, site }

export type Project = (typeof projects)[number]
export type OssEntry = (typeof oss.entries)[number]

const byOrder = (a: Project, b: Project) => a.order - b.order

export const featuredProjects = projects.filter((p) => p.tier === 'featured').sort(byOrder)
export const moreProjects = projects.filter((p) => p.tier === 'more').sort(byOrder)
export const allProjects = [...featuredProjects, ...moreProjects]

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug)
}

export const ossEntries = oss.entries
export const ossCheckedAt = oss.checkedAt
export const ossProjects = oss.projects

/** 61,703 -> "61k". Rounded down, so the label never overstates the count it was read from. */
export function starsLabel(stars: number): string {
  return stars >= 1000 ? `${Math.floor(stars / 1000)}k` : String(stars)
}

/** The newest of several ISO days (YYYY-MM-DD); unset or malformed entries are skipped. */
export function latestDay(...days: (string | undefined)[]): string {
  const valid = days.filter((d): d is string => d !== undefined && /^\d{4}-\d{2}-\d{2}$/.test(d))
  if (valid.length === 0) throw new Error('latestDay: no valid ISO day')
  return valid.sort().at(-1)!
}

/**
 * The site's last-updated day, derived at build: the newest of the dated content files and the day of
 * the last commit (SITE_SOURCE_DAY, set in next.config.ts; the build day when git history is missing).
 */
export const lastUpdated = latestDay(now.updated, oss.checkedAt, process.env.SITE_SOURCE_DAY)

/** Merged PR count for the proof line, computed from the ledger so it can never drift. */
export function mergedPrCount(inProjects: readonly OssEntry['project'][]): number {
  return oss.entries.filter(
    (e) => e.kind === 'pr' && e.status === 'merged' && inProjects.includes(e.project),
  ).length
}

export type ContributionMark = {
  label: 'Found & fixed' | 'Proposed & built'
  /** "Found & fixed" is one of the seven accent uses; "Proposed & built" stays ink-2 (DESIGN.md). */
  tone: 'accent' | 'ink-2'
  issue: number
}

/** The mark for a merged PR that closed an issue its author filed, or null. */
export function contributionMark(e: OssEntry): ContributionMark | null {
  if (e.kind !== 'pr' || e.status !== 'merged') return null
  const own = e.closes?.find((c) => c.filedByOwner)
  if (!own) return null
  return own.kind === 'proposal'
    ? { label: 'Proposed & built', tone: 'ink-2', issue: own.number }
    : { label: 'Found & fixed', tone: 'accent', issue: own.number }
}

const conventionalPrefix =
  /^(feat|fix|docs|chore|refactor|perf|test|build|ci|style|revert)(\([^)]*\))?!?:\s*/

/**
 * "fix(mcp): mark database read tools read-only" -> "Mark database read tools read-only".
 * Only Conventional Commit types are stripped ("db:" or "gmail:" scopes in issue titles stay), and only a
 * plain lowercase first word is capitalised, so identifiers like "isEmptyArray" keep their case.
 */
export function displayTitle(title: string): string {
  const stripped = title.replace(conventionalPrefix, '')
  const firstWord = stripped.split(/\s/, 1)[0] ?? ''
  return /^[a-z]+$/.test(firstWord)
    ? stripped.charAt(0).toUpperCase() + stripped.slice(1)
    : stripped
}
