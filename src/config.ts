import type { IsoDate } from './domain/types'

// The app uses a fixed "today" so the mock data always shows a realistic mix
// of statuses (overdue, due, upcoming, completed), no matter when the demo
// is opened. A real app would use the current date in the site's timezone.
export const DEMO_TODAY: IsoDate = '2026-12-07'
