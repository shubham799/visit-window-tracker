import { getParticipant, getStudies } from '../api/mockApi'
import type { Participant, Study } from '../domain/types'
import { useAsync, type AsyncState } from './useAsync'

export type ParticipantData = { participant: Participant; study: Study }
export type ParticipantState = AsyncState<ParticipantData>

/** Loads one participant and their study (for its visit schedule). */
export function useParticipant(id: string) {
  return useAsync(async (): Promise<ParticipantData> => {
    const [participant, studies] = await Promise.all([getParticipant(id), getStudies()])
    const study = studies.find((s) => s.id === participant.studyId)
    if (!study) throw new Error(`Study ${participant.studyId} not found.`)
    return { participant, study }
  }, [id])
}
