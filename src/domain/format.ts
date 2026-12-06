import type { IsoDate } from './types'

// Formatting in UTC matches how dates.ts stores them, so the shown day never
// shifts with the viewer's timezone. en-GB gives "13 Dec", as in PROBLEM.md.
const shortDate = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
})
const longDate = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

const toDate = (date: IsoDate) => new Date(`${date}T00:00:00Z`)

/** "13 Dec" */
export function formatShortDate(date: IsoDate): string {
  return shortDate.format(toDate(date))
}

/** "Monday, 7 December 2026" */
export function formatLongDate(date: IsoDate): string {
  return longDate.format(toDate(date))
}

/** "13 Dec – 17 Dec", or a single date for an exact-day window. */
export function formatWindow(start: IsoDate, end: IsoDate): string {
  return start === end
    ? formatShortDate(start)
    : `${formatShortDate(start)} – ${formatShortDate(end)}`
}

/** "in 2 days", "today", "3 days ago", or "—" when there is no open window. */
export function formatDaysUntil(days: number | null): string {
  if (days === null) return '—'
  if (days === 0) return 'today'
  const n = Math.abs(days)
  const unit = n === 1 ? 'day' : 'days'
  return days > 0 ? `in ${n} ${unit}` : `${n} ${unit} ago`
}

const mediumDate = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

/** "21 Nov 2026" */
export function formatMediumDate(date: IsoDate): string {
  return mediumDate.format(toDate(date))
}

// Note timestamps are real moments, so they're shown in the viewer's timezone.
const dateTime = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

/** "5 Dec 2026, 10:15" for a full ISO timestamp. */
export function formatDateTime(timestamp: string): string {
  return dateTime.format(new Date(timestamp))
}
