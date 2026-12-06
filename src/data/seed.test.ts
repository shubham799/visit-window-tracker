import { describe, expect, it } from 'vitest'
import { DEMO_TODAY } from '../config'
import { compareDates } from '../domain/dates'
import type { Participant, Study, VisitStatus } from '../domain/types'
import { getVisitStatus } from '../domain/visitWindow'
import seed from './seed.json'

// Guards the demo: the seed must stay valid and keep showing every status
// relative to DEMO_TODAY, so the data can't silently go stale.
const { studies, participants } = seed as { studies: Study[]; participants: Participant[] }
const studyById = new Map(studies.map((s) => [s.id, s]))

describe('seed data', () => {
  it('has unique participant ids', () => {
    expect(new Set(participants.map((p) => p.id)).size).toBe(participants.length)
  })

  it('only references existing studies and visits', () => {
    for (const p of participants) {
      const study = studyById.get(p.studyId)
      expect(study, p.id).toBeDefined()
      const visitIds = new Set(study!.visits.map((v) => v.id))
      for (const c of p.completedVisits) expect(visitIds.has(c.visitId), p.id).toBe(true)
    }
  })

  it('has no dates after DEMO_TODAY', () => {
    for (const p of participants) {
      expect(compareDates(p.day0Date, DEMO_TODAY), p.id).toBeLessThanOrEqual(0)
      for (const c of p.completedVisits) {
        expect(compareDates(c.completedDate, DEMO_TODAY), p.id).toBeLessThanOrEqual(0)
      }
    }
  })

  it('only uses valid adverse event severities', () => {
    for (const p of participants) {
      for (const ae of p.adverseEvents)
        expect(['mild', 'moderate', 'severe']).toContain(ae.severity)
    }
  })

  it('shows every visit status on DEMO_TODAY', () => {
    const statuses = new Set<VisitStatus>()
    for (const p of participants) {
      for (const visit of studyById.get(p.studyId)!.visits) {
        const completed = p.completedVisits.find((c) => c.visitId === visit.id)
        statuses.add(getVisitStatus(p.day0Date, visit, completed, DEMO_TODAY))
      }
    }
    expect([...statuses].sort()).toEqual([
      'completed_in_window',
      'completed_out_of_window',
      'due',
      'overdue',
      'upcoming',
    ])
  })
})
