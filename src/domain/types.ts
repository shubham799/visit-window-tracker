/** A calendar date with no time or timezone, always formatted "YYYY-MM-DD". */
export type IsoDate = string

export type Study = {
  id: string
  name: string // e.g. "ONC-101"
  therapeuticArea: string // e.g. "Oncology"
  // The protocol's visit schedule, stored once per study. Every participant
  // in the study follows it, counted from their own Day 0.
  visits: VisitDefinition[]
}

export type VisitDefinition = {
  id: string
  name: string // e.g. "Visit 2"
  targetDay: number // days after Day 0
  windowBefore: number // days allowed before the target day
  windowAfter: number // days allowed after the target day
}

export type CompletedVisit = {
  visitId: string
  completedDate: IsoDate
}

export type AdverseEventSeverity = 'mild' | 'moderate' | 'severe'

export type AdverseEvent = {
  id: string
  description: string
  severity: AdverseEventSeverity
  isOpen: boolean
}

export type Note = {
  id: string
  text: string
  createdAt: string // full ISO timestamp, e.g. "2026-12-06T09:30:00.000Z"
}

export type Participant = {
  id: string // e.g. "P-0012"
  name: string
  studyId: string
  day0Date: IsoDate
  completedVisits: CompletedVisit[]
  adverseEvents: AdverseEvent[]
  notes: Note[]
}

export type VisitStatus =
  'upcoming' | 'due' | 'overdue' | 'completed_in_window' | 'completed_out_of_window'

export type VisitWindow = {
  targetDate: IsoDate
  windowStart: IsoDate
  windowEnd: IsoDate
}
