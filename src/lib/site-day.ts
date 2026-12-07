import { execFileSync } from 'node:child_process'

const isoDay = /^\d{4}-\d{2}-\d{2}$/

/**
 * The day of the last commit (committer date, YYYY-MM-DD), or null when git or its history is missing,
 * as on hosts that build from a snapshot without `.git`.
 */
export function commitDay(cwd = process.cwd()): string | null {
  try {
    const day = execFileSync('git', ['log', '-1', '--format=%cs'], {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim()
    return isoDay.test(day) ? day : null
  } catch {
    return null
  }
}

/** The day the site was built from: the last commit's day, or today (UTC) without git history. */
export function buildSourceDay(now = new Date()): string {
  return commitDay() ?? now.toISOString().slice(0, 10)
}
