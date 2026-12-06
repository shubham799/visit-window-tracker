import { describe, expect, it } from 'vitest'
import type { CompletedVisit, Participant, VisitDefinition } from './types'
import {
  getNextOpenVisit,
  getParticipantUrgency,
  getVisitStatus,
  getVisitWindow,
} from './visitWindow'

// The example from PROBLEM.md: Day 0 is 1 December, so Visit 2
// (Day 14, ±2 days) has a window of 13–17 December.
const DAY0 = '2026-12-01'
const VISIT_1: VisitDefinition = {
  id: 'v1',
  name: 'Visit 1',
  targetDay: 0,
  windowBefore: 0,
  windowAfter: 0,
}
const VISIT_2: VisitDefinition = {
  id: 'v2',
  name: 'Visit 2',
  targetDay: 14,
  windowBefore: 2,
  windowAfter: 2,
}
const VISIT_3: VisitDefinition = {
  id: 'v3',
  name: 'Visit 3',
  targetDay: 28,
  windowBefore: 3,
  windowAfter: 3,
}

const SCHEDULE = [VISIT_1, VISIT_2, VISIT_3]

function completedOn(visitId: string, completedDate: string): CompletedVisit {
  return { visitId, completedDate }
}

function makeParticipant(overrides: Partial<Participant> = {}): Participant {
  return {
    id: 'P-0001',
    name: 'Priya',
    studyId: 'ONC-101',
    day0Date: DAY0,
    completedVisits: [],
    adverseEvents: [],
    notes: [],
    ...overrides,
  }
}

describe('getVisitWindow', () => {
  it('computes the target date and window from Day 0', () => {
    expect(getVisitWindow(DAY0, VISIT_2)).toEqual({
      targetDate: '2026-12-15',
      windowStart: '2026-12-13',
      windowEnd: '2026-12-17',
    })
  })

  it('has a single-day window for an exact-day visit', () => {
    expect(getVisitWindow(DAY0, VISIT_1)).toEqual({
      targetDate: DAY0,
      windowStart: DAY0,
      windowEnd: DAY0,
    })
  })
})

describe('getVisitStatus', () => {
  describe('not completed', () => {
    it('is upcoming before the window opens', () => {
      expect(getVisitStatus(DAY0, VISIT_2, undefined, '2026-12-12')).toBe('upcoming')
    })

    it('is due on the first day of the window', () => {
      expect(getVisitStatus(DAY0, VISIT_2, undefined, '2026-12-13')).toBe('due')
    })

    it('is due on the last day of the window', () => {
      expect(getVisitStatus(DAY0, VISIT_2, undefined, '2026-12-17')).toBe('due')
    })

    it('is overdue the day after the window closes', () => {
      expect(getVisitStatus(DAY0, VISIT_2, undefined, '2026-12-18')).toBe('overdue')
    })
  })

  describe('completed', () => {
    // `today` is well after the window to show it no longer matters.
    const today = '2027-02-01'

    it('is in window when completed on the first day of the window', () => {
      const completed = completedOn('v2', '2026-12-13')
      expect(getVisitStatus(DAY0, VISIT_2, completed, today)).toBe('completed_in_window')
    })

    it('is in window when completed on the last day of the window', () => {
      const completed = completedOn('v2', '2026-12-17')
      expect(getVisitStatus(DAY0, VISIT_2, completed, today)).toBe('completed_in_window')
    })

    it('is out of window when completed one day after the window', () => {
      const completed = completedOn('v2', '2026-12-18')
      expect(getVisitStatus(DAY0, VISIT_2, completed, today)).toBe('completed_out_of_window')
    })

    it('is out of window when completed one day before the window', () => {
      const completed = completedOn('v2', '2026-12-12')
      expect(getVisitStatus(DAY0, VISIT_2, completed, today)).toBe('completed_out_of_window')
    })
  })
})

describe('getNextOpenVisit', () => {
  it('returns the earliest visit that is not completed, with status and window', () => {
    const participant = makeParticipant({
      completedVisits: [completedOn('v1', DAY0)],
    })
    expect(getNextOpenVisit(participant, SCHEDULE, '2026-12-14')).toEqual({
      visit: VISIT_2,
      status: 'due',
      window: { targetDate: '2026-12-15', windowStart: '2026-12-13', windowEnd: '2026-12-17' },
    })
  })

  it('does not depend on the order visits are listed in', () => {
    const participant = makeParticipant({ completedVisits: [completedOn('v1', DAY0)] })
    const reversed = [VISIT_3, VISIT_2, VISIT_1]
    expect(getNextOpenVisit(participant, reversed, '2026-12-14')?.visit.id).toBe('v2')
  })

  it('returns null when all visits are completed', () => {
    const participant = makeParticipant({
      completedVisits: [
        completedOn('v1', DAY0),
        completedOn('v2', '2026-12-15'),
        completedOn('v3', '2026-12-29'),
      ],
    })
    expect(getNextOpenVisit(participant, SCHEDULE, '2027-01-15')).toBeNull()
  })
})

describe('getParticipantUrgency', () => {
  const today = '2026-12-16'
  const v1Done = completedOn('v1', DAY0)

  // Each participant's next open visit is Visit 2 (window 13–17 Dec relative
  // to their own Day 0), so shifting Day 0 shifts where `today` falls.
  const overdue = makeParticipant({
    id: 'overdue',
    day0Date: '2026-11-20', // window 2–6 Dec: closed
    completedVisits: [completedOn('v1', '2026-11-20')],
  })
  const dueClosingSoon = makeParticipant({
    id: 'due-soon',
    day0Date: '2026-12-01', // window 13–17 Dec: closes in 1 day
    completedVisits: [v1Done],
  })
  const dueClosingLater = makeParticipant({
    id: 'due-later',
    day0Date: '2026-12-03', // window 15–19 Dec: closes in 3 days
    completedVisits: [completedOn('v1', '2026-12-03')],
  })
  const upcoming = makeParticipant({
    id: 'upcoming',
    day0Date: '2026-12-10', // window 22–26 Dec: not open yet
    completedVisits: [completedOn('v1', '2026-12-10')],
  })
  const allCompleted = makeParticipant({
    id: 'completed',
    completedVisits: [v1Done, completedOn('v2', '2026-12-15'), completedOn('v3', '2026-12-29')],
  })

  it('orders overdue, then due, then upcoming, then fully completed', () => {
    const shuffled = [allCompleted, upcoming, dueClosingLater, overdue, dueClosingSoon]
    const sorted = [...shuffled].sort(
      (a, b) =>
        getParticipantUrgency(a, SCHEDULE, today) - getParticipantUrgency(b, SCHEDULE, today),
    )
    expect(sorted.map((p) => p.id)).toEqual([
      'overdue',
      'due-soon',
      'due-later',
      'upcoming',
      'completed',
    ])
  })

  it('puts the longest-overdue participant first', () => {
    const recentlyOverdue = makeParticipant({
      id: 'recent',
      day0Date: '2026-11-25', // window 7–11 Dec
      completedVisits: [completedOn('v1', '2026-11-25')],
    })
    expect(getParticipantUrgency(overdue, SCHEDULE, today)).toBeLessThan(
      getParticipantUrgency(recentlyOverdue, SCHEDULE, today),
    )
  })
})
