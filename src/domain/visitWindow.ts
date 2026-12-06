/**
 * Visit-window rules.
 *
 * Kept as pure functions, separate from React, because this is where a bug
 * would cause a real protocol deviation. Pure functions with `today` passed
 * in can be unit-tested exhaustively and deterministically (no system clock,
 * no rendering), and every screen derives statuses the same way.
 */
import { addDays, compareDates, diffInDays } from './dates'
import type {
  CompletedVisit,
  IsoDate,
  Participant,
  VisitDefinition,
  VisitStatus,
  VisitWindow,
} from './types'

export function getVisitWindow(day0Date: IsoDate, visit: VisitDefinition): VisitWindow {
  const targetDate = addDays(day0Date, visit.targetDay)
  return {
    targetDate,
    windowStart: addDays(targetDate, -visit.windowBefore),
    windowEnd: addDays(targetDate, visit.windowAfter),
  }
}

export function getVisitStatus(
  day0Date: IsoDate,
  visit: VisitDefinition,
  completed: CompletedVisit | undefined,
  today: IsoDate,
): VisitStatus {
  const { windowStart, windowEnd } = getVisitWindow(day0Date, visit)

  if (completed) {
    // Both window edges are inclusive.
    const inWindow =
      compareDates(completed.completedDate, windowStart) >= 0 &&
      compareDates(completed.completedDate, windowEnd) <= 0
    return inWindow ? 'completed_in_window' : 'completed_out_of_window'
  }

  if (compareDates(today, windowEnd) > 0) return 'overdue'
  if (compareDates(today, windowStart) >= 0) return 'due'
  return 'upcoming'
}

export type OpenVisit = {
  visit: VisitDefinition
  status: Extract<VisitStatus, 'upcoming' | 'due' | 'overdue'>
  window: VisitWindow
}

/**
 * The earliest (by target day) visit in the schedule not yet completed,
 * or null if all are done. `schedule` is the participant's study visits.
 */
export function getNextOpenVisit(
  participant: Participant,
  schedule: VisitDefinition[],
  today: IsoDate,
): OpenVisit | null {
  const completedIds = new Set(participant.completedVisits.map((c) => c.visitId))
  const next = [...schedule]
    .sort((a, b) => a.targetDay - b.targetDay)
    .find((visit) => !completedIds.has(visit.id))
  if (!next) return null

  return {
    visit: next,
    // No completion record, so this is always one of the three open statuses.
    status: getVisitStatus(participant.day0Date, next, undefined, today) as OpenVisit['status'],
    window: getVisitWindow(participant.day0Date, next),
  }
}

// Each status group gets its own band of numbers so groups never interleave;
// within a band, the offset orders participants by how pressing they are.
const BAND = 100_000
const OVERDUE_BAND = 0
const DUE_BAND = 1 * BAND
const UPCOMING_BAND = 2 * BAND
const ALL_COMPLETED = 3 * BAND

/**
 * Sort key for "who needs attention first": lower = more urgent.
 * Overdue (longest overdue first) < due (soonest-closing window first)
 * < upcoming (soonest-opening window first) < all visits completed.
 */
export function getParticipantUrgency(
  participant: Participant,
  schedule: VisitDefinition[],
  today: IsoDate,
): number {
  const next = getNextOpenVisit(participant, schedule, today)
  if (!next) return ALL_COMPLETED

  const { windowStart, windowEnd } = next.window
  switch (next.status) {
    case 'overdue':
      // Negative: the window closed this many days ago, so older misses sort first.
      return OVERDUE_BAND + diffInDays(windowEnd, today)
    case 'due':
      return DUE_BAND + diffInDays(windowEnd, today)
    case 'upcoming':
      return UPCOMING_BAND + diffInDays(windowStart, today)
  }
}
