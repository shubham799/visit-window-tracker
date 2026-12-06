import { getParticipants, getStudies } from '../api/mockApi'
import type { Participant, Study } from '../domain/types'
import { useAsync, type AsyncState } from './useAsync'

export type ParticipantsData = { participants: Participant[]; studies: Study[] }
export type ParticipantsState = AsyncState<ParticipantsData>

/** Loads all participants and studies together, for the dashboard. */
export function useParticipants() {
  const { state, retry } = useAsync(async (): Promise<ParticipantsData> => {
    const [participants, studies] = await Promise.all([getParticipants(), getStudies()])
    return { participants, studies }
  }, [])
  return { state, retry }
}
