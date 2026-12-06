import type { IsoDate } from './types'

// All date math happens in UTC on midnight timestamps. Parsing "YYYY-MM-DD"
// ourselves (instead of `new Date(str)` or local-time getters) means the
// user's timezone and daylight saving can never shift a date by a day.

const MS_PER_DAY = 24 * 60 * 60 * 1000
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/

function toUtcMs(date: IsoDate): number {
  const match = ISO_DATE.exec(date)
  if (!match) throw new Error(`Invalid date "${date}", expected YYYY-MM-DD`)
  const [, year, month, day] = match
  return Date.UTC(Number(year), Number(month) - 1, Number(day))
}

function fromUtcMs(ms: number): IsoDate {
  return new Date(ms).toISOString().slice(0, 10)
}

/** Returns the date `days` calendar days after `date` (negative goes back). */
export function addDays(date: IsoDate, days: number): IsoDate {
  return fromUtcMs(toUtcMs(date) + days * MS_PER_DAY)
}

/** Calendar days from `from` to `to`: positive if `to` is later. */
export function diffInDays(to: IsoDate, from: IsoDate): number {
  return Math.round((toUtcMs(to) - toUtcMs(from)) / MS_PER_DAY)
}

/** -1, 0 or 1, usable directly as an Array.sort comparator. */
export function compareDates(a: IsoDate, b: IsoDate): -1 | 0 | 1 {
  return Math.sign(diffInDays(a, b)) as -1 | 0 | 1
}
