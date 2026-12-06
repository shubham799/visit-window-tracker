import { describe, expect, it } from 'vitest'
import {
  filterRows,
  getSummary,
  sortRows,
  toParticipantRow,
  type ParticipantRow,
  type RowFilters,
} from './participantList'
import type { Participant, Study } from './types'

const TODAY = '2026-12-16'

const STUDY: Study = {
  id: 'onc-101',
  name: 'ONC-101',
  therapeuticArea: 'Oncology',
  visits: [
    { id: 'v1', name: 'Visit 1', targetDay: 0, windowBefore: 0, windowAfter: 0 },
    { id: 'v2', name: 'Visit 2', targetDay: 14, windowBefore: 2, windowAfter: 2 },
  ],
}

function makeParticipant(overrides: Partial<Participant> = {}): Participant {
  return {
    id: 'P-0001',
    name: 'Priya Raman',
    studyId: 'onc-101',
    day0Date: '2026-12-01', // Visit 2 window: 13–17 Dec
    completedVisits: [{ visitId: 'v1', completedDate: '2026-12-01' }],
    adverseEvents: [],
    notes: [],
    ...overrides,
  }
}

describe('toParticipantRow', () => {
  it('flattens the participant, study and next open visit', () => {
    const participant = makeParticipant({
      adverseEvents: [
        { id: 'ae1', description: 'Nausea', severity: 'mild', isOpen: true },
        { id: 'ae2', description: 'Fatigue', severity: 'mild', isOpen: false },
      ],
    })
    expect(toParticipantRow(participant, STUDY, TODAY)).toEqual({
      id: 'P-0001',
      name: 'Priya Raman',
      studyId: 'onc-101',
      studyName: 'ONC-101',
      nextVisit: { name: 'Visit 2', windowStart: '2026-12-13', windowEnd: '2026-12-17' },
      status: 'due',
      daysUntilWindowCloses: 1,
      openAdverseEvents: 1,
      urgency: expect.any(Number),
    })
  })

  it('is "complete" with no next visit when all visits are done', () => {
    const participant = makeParticipant({
      completedVisits: [
        { visitId: 'v1', completedDate: '2026-12-01' },
        { visitId: 'v2', completedDate: '2026-12-15' },
      ],
    })
    const row = toParticipantRow(participant, STUDY, TODAY)
    expect(row.status).toBe('complete')
    expect(row.nextVisit).toBeNull()
    expect(row.daysUntilWindowCloses).toBeNull()
  })

  it('has negative days until close once the window has passed', () => {
    const row = toParticipantRow(makeParticipant(), STUDY, '2026-12-20')
    expect(row.status).toBe('overdue')
    expect(row.daysUntilWindowCloses).toBe(-3)
  })
})

// Hand-built rows keep the filter/sort tests independent of date logic.
function row(overrides: Partial<ParticipantRow>): ParticipantRow {
  return {
    id: 'P-0000',
    name: 'Someone',
    studyId: 'onc-101',
    studyName: 'ONC-101',
    nextVisit: { name: 'Visit 2', windowStart: '2026-12-13', windowEnd: '2026-12-17' },
    status: 'upcoming',
    daysUntilWindowCloses: 5,
    openAdverseEvents: 0,
    urgency: 200_000,
    ...overrides,
  }
}

const ROWS: ParticipantRow[] = [
  row({
    id: 'P-0001',
    name: 'Amara Okafor',
    status: 'due',
    urgency: 100_001,
    openAdverseEvents: 2,
    nextVisit: { name: 'Visit 2', windowStart: '2026-12-14', windowEnd: '2026-12-18' },
  }),
  row({
    id: 'P-0002',
    name: 'Daniel Reyes',
    studyId: 'card-204',
    studyName: 'CARD-204',
    status: 'overdue',
    urgency: -3,
    openAdverseEvents: 1,
    nextVisit: { name: 'Visit 3', windowStart: '2026-12-01', windowEnd: '2026-12-05' },
  }),
  row({
    id: 'P-0003',
    name: 'Chloe Martin',
    status: 'complete',
    urgency: 300_000,
    nextVisit: null,
    daysUntilWindowCloses: null,
  }),
  row({
    id: 'P-0012',
    name: 'Ben Carter',
    studyId: 'card-204',
    studyName: 'CARD-204',
    status: 'upcoming',
    urgency: 200_004,
    nextVisit: { name: 'Visit 2', windowStart: '2026-12-20', windowEnd: '2026-12-22' },
  }),
]

const NO_FILTERS: RowFilters = { search: '', studyId: null, status: null }
const ids = (rows: ParticipantRow[]) => rows.map((r) => r.id)

describe('filterRows', () => {
  it('returns every row with no filters', () => {
    expect(filterRows(ROWS, NO_FILTERS)).toHaveLength(ROWS.length)
  })

  it('searches names case-insensitively', () => {
    expect(ids(filterRows(ROWS, { ...NO_FILTERS, search: 'aMArA' }))).toEqual(['P-0001'])
  })

  it('searches IDs, including partial IDs', () => {
    expect(ids(filterRows(ROWS, { ...NO_FILTERS, search: 'p-0012' }))).toEqual(['P-0012'])
    expect(ids(filterRows(ROWS, { ...NO_FILTERS, search: '0012' }))).toEqual(['P-0012'])
  })

  it('ignores surrounding whitespace in the search', () => {
    expect(ids(filterRows(ROWS, { ...NO_FILTERS, search: '  chloe ' }))).toEqual(['P-0003'])
  })

  it('filters by study', () => {
    expect(ids(filterRows(ROWS, { ...NO_FILTERS, studyId: 'card-204' }))).toEqual([
      'P-0002',
      'P-0012',
    ])
  })

  it('filters by status', () => {
    expect(ids(filterRows(ROWS, { ...NO_FILTERS, status: 'overdue' }))).toEqual(['P-0002'])
    expect(ids(filterRows(ROWS, { ...NO_FILTERS, status: 'complete' }))).toEqual(['P-0003'])
  })

  it('combines filters', () => {
    const filters: RowFilters = { search: 'ben', studyId: 'card-204', status: 'upcoming' }
    expect(ids(filterRows(ROWS, filters))).toEqual(['P-0012'])
    expect(filterRows(ROWS, { ...filters, status: 'due' })).toEqual([])
  })
})

describe('sortRows', () => {
  it('sorts by urgency by default', () => {
    expect(ids(sortRows(ROWS))).toEqual(['P-0002', 'P-0001', 'P-0012', 'P-0003'])
  })

  it('sorts by name', () => {
    expect(ids(sortRows(ROWS, 'name'))).toEqual(['P-0001', 'P-0012', 'P-0003', 'P-0002'])
  })

  it('sorts by next visit window, with no next visit last', () => {
    expect(ids(sortRows(ROWS, 'nextVisit'))).toEqual(['P-0002', 'P-0001', 'P-0012', 'P-0003'])
  })

  it('does not mutate the input', () => {
    const before = ids(ROWS)
    sortRows(ROWS, 'name')
    expect(ids(ROWS)).toEqual(before)
  })
})

describe('getSummary', () => {
  it('counts overdue, due now and open adverse events', () => {
    expect(getSummary(ROWS)).toEqual({ overdue: 1, dueNow: 1, openAdverseEvents: 3 })
  })

  it('is all zeros for no rows', () => {
    expect(getSummary([])).toEqual({ overdue: 0, dueNow: 0, openAdverseEvents: 0 })
  })
})
