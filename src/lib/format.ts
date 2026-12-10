import { tie } from './typography'

// Date labels. en-US short months are always three letters ("Sep", not en-GB's "Sept").
const monthYear = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})
const fullDate = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

/** "2026-09-29" -> "Sep 2026" */
export const formatMonth = (isoDay: string) => monthYear.format(new Date(isoDay))
/** "2026-11-30" -> "30 November 2026", with the day tied to its month. */
export const formatDay = (isoDay: string) => tie(fullDate.format(new Date(isoDay)))
