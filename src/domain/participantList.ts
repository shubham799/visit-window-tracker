import { diffInDays } from './dates'
import type { IsoDate, Participant, Study } from './types'
import { getNextOpenVisit, getParticipantUrgency, type OpenVisit } from './visitWindow'

/** A participant's overall status: their next open visit's, or "complete". */
export type ParticipantStatus = OpenVisit['status'] | 'complete'
export const PARTICIPANT_STATUSES: ParticipantStatus[] = ['overdue', 'due', 'upcoming', 'complete']

export type SortBy = 'urgency' | 'name' | 'nextVisit'
export const SORT_OPTIONS: SortBy[] = ['urgency', 'name', 'nextVisit']

/** Flat, display-ready summary of one participant for the dashboard list. */
export type ParticipantRow = {
  id: string
  name: string
  studyId: string
  studyName: string
  nextVisit: { name: string; windowStart: IsoDate; windowEnd: IsoDate } | null
  status: ParticipantStatus
  /** Negative once the window has closed; null when all visits are done. */
  daysUntilWindowCloses: number | null
  openAdverseEvents: number
  urgency: number
}

export type RowFilters = {
  search: string
  studyId: string | null // null = all studies
  status: ParticipantStatus | null // null = all statuses
}

export function toParticipantRow(
  participant: Participant,
  study: Study,
  today: IsoDate,
): ParticipantRow {
  const next = getNextOpenVisit(participant, study.visits, today)
  return {
    id: participant.id,
    name: participant.name,
    studyId: study.id,
    studyName: study.name,
    nextVisit: next && {
      name: next.visit.name,
      windowStart: next.window.windowStart,
      windowEnd: next.window.windowEnd,
    },
    status: next ? next.status : 'complete',
    daysUntilWindowCloses: next && diffInDays(next.window.windowEnd, today),
    openAdverseEvents: participant.adverseEvents.filter((ae) => ae.isOpen).length,
    urgency: getParticipantUrgency(participant, study.visits, today),
  }
}

export function filterRows(rows: ParticipantRow[], filters: RowFilters): ParticipantRow[] {
  const query = filters.search.trim().toLowerCase()
  return rows.filter(
    (row) =>
      (query === '' ||
        row.name.toLowerCase().includes(query) ||
        row.id.toLowerCase().includes(query)) &&
      (filters.studyId === null || row.studyId === filters.studyId) &&
      (filters.status === null || row.status === filters.status),
  )
}

const byName = (a: ParticipantRow, b: ParticipantRow) => a.name.localeCompare(b.name)

const comparators: Record<SortBy, (a: ParticipantRow, b: ParticipantRow) => number> = {
  urgency: (a, b) => a.urgency - b.urgency || byName(a, b),
  name: byName,
  // Soonest-opening window first; participants with no visits left go last.
  nextVisit: (a, b) => {
    if (!a.nextVisit || !b.nextVisit) return Number(!a.nextVisit) - Number(!b.nextVisit)
    return diffInDays(a.nextVisit.windowStart, b.nextVisit.windowStart) || byName(a, b)
  },
}

/** Returns a new sorted array; the input is left untouched. */
export function sortRows(rows: ParticipantRow[], sortBy: SortBy = 'urgency'): ParticipantRow[] {
  return [...rows].sort(comparators[sortBy])
}

export type Summary = { overdue: number; dueNow: number; openAdverseEvents: number }

/** Counts participants overdue / due now, and the total number of open adverse events. */
export function getSummary(rows: ParticipantRow[]): Summary {
  return {
    overdue: rows.filter((r) => r.status === 'overdue').length,
    dueNow: rows.filter((r) => r.status === 'due').length,
    openAdverseEvents: rows.reduce((sum, r) => sum + r.openAdverseEvents, 0),
  }
}
