import seed from '../data/seed.json'
import type { IsoDate, Note, Participant, Study } from '../domain/types'

/**
 * In-memory stand-in for a backend. Every call waits a random 400–900 ms so
 * loading states are real, and fails when the page URL has `?fail=1` so the
 * error state can be demoed. Changes last until the page is refreshed.
 */

type Store = { studies: Study[]; participants: Participant[] }

// JSON imports are typed loosely (e.g. severity is `string`, not the union),
// so we assert the shape here; seed.test.ts checks the data really is valid.
// Cloned so writes never modify the imported module itself.
const store: Store = structuredClone(seed as Store)

const MIN_DELAY_MS = 400
const MAX_DELAY_MS = 900
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

function wait(): Promise<void> {
  const ms = MIN_DELAY_MS + Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS)
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function shouldFail(): boolean {
  return new URLSearchParams(window.location.search).get('fail') === '1'
}

/** Every call goes through here: delay, optional failure, then a copy of the result. */
async function respond<T>(handle: () => T): Promise<T> {
  await wait()
  if (shouldFail()) {
    throw new Error('Could not reach the server. (Simulated failure: remove ?fail=1 from the URL.)')
  }
  // A copy, like data crossing a network: callers can't change the
  // "server" by mutating what they received.
  return structuredClone(handle())
}

function findParticipant(id: string): Participant {
  const participant = store.participants.find((p) => p.id === id)
  if (!participant) throw new Error(`Participant ${id} not found.`)
  return participant
}

export function getStudies(): Promise<Study[]> {
  return respond(() => store.studies)
}

export function getParticipants(): Promise<Participant[]> {
  return respond(() => store.participants)
}

export function getParticipant(id: string): Promise<Participant> {
  return respond(() => findParticipant(id))
}

export function completeVisit(
  participantId: string,
  visitId: string,
  completedDate: IsoDate,
): Promise<Participant> {
  return respond(() => {
    const participant = findParticipant(participantId)
    const study = store.studies.find((s) => s.id === participant.studyId)
    if (!study?.visits.some((v) => v.id === visitId)) {
      throw new Error(`Visit ${visitId} not found for participant ${participantId}.`)
    }
    if (participant.completedVisits.some((c) => c.visitId === visitId)) {
      throw new Error(`Visit ${visitId} is already completed.`)
    }
    if (!ISO_DATE.test(completedDate)) {
      throw new Error(`Invalid date "${completedDate}", expected YYYY-MM-DD.`)
    }
    participant.completedVisits.push({ visitId, completedDate })
    return participant
  })
}

export function addNote(participantId: string, text: string): Promise<Participant> {
  return respond(() => {
    const participant = findParticipant(participantId)
    const trimmed = text.trim()
    if (!trimmed) throw new Error('A note cannot be empty.')
    const note: Note = {
      id: crypto.randomUUID(),
      text: trimmed,
      createdAt: new Date().toISOString(),
    }
    participant.notes.push(note)
    return participant
  })
}
