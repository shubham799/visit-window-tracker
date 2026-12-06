import { useSearchParams } from 'react-router'
import {
  PARTICIPANT_STATUSES,
  SORT_OPTIONS,
  type ParticipantStatus,
  type SortBy,
} from '../domain/participantList'

// Filters live in the URL so a filtered view can be bookmarked or shared,
// and the back button undoes a filter change.
const KEYS = { search: 'q', studyId: 'study', status: 'status', sortBy: 'sort' } as const
const DEFAULT_SORT: SortBy = 'urgency'

function oneOf<T extends string>(value: string | null, options: readonly T[]): T | null {
  return options.includes(value as T) ? (value as T) : null
}

export function useParticipantFilters() {
  const [params, setParams] = useSearchParams()

  // Anything missing or invalid in the URL falls back to the default.
  const search = params.get(KEYS.search) ?? ''
  // Any non-empty study id is accepted: an unknown one simply matches no rows.
  const studyId = params.get(KEYS.studyId) || null
  const status = oneOf(params.get(KEYS.status), PARTICIPANT_STATUSES)
  const sortBy = oneOf(params.get(KEYS.sortBy), SORT_OPTIONS) ?? DEFAULT_SORT

  /** Sets one param, leaving it out of the URL when it's the default. */
  function update(key: string, value: string | null, isDefault: boolean, replace = false) {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value === null || isDefault) next.delete(key)
        else next.set(key, value)
        return next
      },
      { replace },
    )
  }

  return {
    search,
    studyId,
    status,
    sortBy,
    // Replace, not push: typing shouldn't add a history entry per keystroke.
    setSearch: (value: string) => update(KEYS.search, value, value === '', true),
    setStudyId: (value: string | null) => update(KEYS.studyId, value, value === null),
    setStatus: (value: ParticipantStatus | null) => update(KEYS.status, value, value === null),
    setSortBy: (value: SortBy) => update(KEYS.sortBy, value, value === DEFAULT_SORT),
    /** Clears search, study and status; keeps the chosen sort order. */
    clearFilters: () =>
      setParams((prev) => {
        const next = new URLSearchParams(prev)
        next.delete(KEYS.search)
        next.delete(KEYS.studyId)
        next.delete(KEYS.status)
        return next
      }),
  }
}
