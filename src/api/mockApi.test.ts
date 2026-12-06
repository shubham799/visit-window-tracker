import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import seed from '../data/seed.json'
import { isNotFoundError } from './errors'
import { addNote, completeVisit, getParticipant, getParticipants, getStudies } from './mockApi'

// Fake timers let tests skip the simulated network delay.
beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  window.history.replaceState(null, '', '/')
})

/** Resolves a mock API call without waiting for its delay. */
async function settle<T>(promise: Promise<T>): Promise<T> {
  // Attach the rejection handler before advancing timers, so a rejection
  // is never briefly "unhandled".
  const result = promise.then(
    (value) => ({ ok: true as const, value }),
    (error: unknown) => ({ ok: false as const, error }),
  )
  await vi.runAllTimersAsync()
  const outcome = await result
  if (!outcome.ok) throw outcome.error
  return outcome.value
}

describe('mockApi', () => {
  it('returns all studies and participants', async () => {
    expect(await settle(getStudies())).toHaveLength(seed.studies.length)
    expect(await settle(getParticipants())).toHaveLength(seed.participants.length)
  })

  it('returns one participant by id', async () => {
    expect((await settle(getParticipant('P-0001'))).name).toBe('Amara Okafor')
  })

  it('rejects with a "not found" error for an unknown id', async () => {
    const result = settle(getParticipant('P-9999'))
    await expect(result).rejects.toThrow('Participant P-9999 not found.')
    expect(isNotFoundError(await result.catch((e: unknown) => e))).toBe(true)
  })

  it('persists a completed visit for later calls', async () => {
    // P-0001 (ONC-101) has only Visit 1 completed.
    await settle(completeVisit('P-0001', 'onc-v2', '2026-12-07'))
    const participant = await settle(getParticipant('P-0001'))
    expect(participant.completedVisits).toContainEqual({
      visitId: 'onc-v2',
      completedDate: '2026-12-07',
    })
  })

  it('rejects completing a visit that is not in the study schedule', async () => {
    await expect(settle(completeVisit('P-0001', 'card-v2', '2026-12-07'))).rejects.toThrow(
      'not found',
    )
  })

  it('persists a new note for later calls', async () => {
    await settle(addNote('P-0002', '  Called, confirmed Visit 3.  '))
    const participant = await settle(getParticipant('P-0002'))
    expect(participant.notes.at(-1)?.text).toBe('Called, confirmed Visit 3.')
  })

  it('rejects an empty note', async () => {
    await expect(settle(addNote('P-0002', '   '))).rejects.toThrow('cannot be empty')
  })

  it('returns copies, so callers cannot change stored data', async () => {
    const first = await settle(getParticipant('P-0003'))
    first.name = 'Changed'
    expect((await settle(getParticipant('P-0003'))).name).not.toBe('Changed')
  })

  it('fails only saving calls when the URL has ?failSave=1', async () => {
    window.history.replaceState(null, '', '/?failSave=1')
    await expect(settle(getParticipant('P-0004'))).resolves.toMatchObject({ id: 'P-0004' })
    await expect(settle(addNote('P-0004', 'Hello'))).rejects.toThrow('failSave=1')
    await expect(settle(completeVisit('P-0004', 'onc-v4', '2026-12-07'))).rejects.toThrow(
      'failSave=1',
    )
  })

  it('fails every call when the URL has ?fail=1', async () => {
    window.history.replaceState(null, '', '/?fail=1')
    await expect(settle(getParticipants())).rejects.toThrow('Could not reach the server')
  })
})
