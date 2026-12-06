import { useDeferredValue, useMemo } from 'react'
import { useLocation } from 'react-router'
import { EmptyState } from '../../components/EmptyState'
import { ErrorState } from '../../components/ErrorState'
import { Skeleton } from '../../components/Skeleton'
import { DEMO_TODAY } from '../../config'
import { formatLongDate } from '../../domain/format'
import {
  filterRows,
  getSummary,
  sortRows,
  toParticipantRow,
  type ParticipantRow,
} from '../../domain/participantList'
import { useParticipantFilters } from '../../hooks/useParticipantFilters'
import { useParticipants } from '../../hooks/useParticipants'
import type { DashboardLinkState } from '../../navigation'
import { FilterBar } from './FilterBar'
import { ParticipantCards } from './ParticipantCards'
import { ParticipantTable } from './ParticipantTable'
import { SummaryCards } from './SummaryCards'

const SORT_CAPTIONS = {
  urgency: 'most urgent first',
  name: 'name',
  nextVisit: 'next visit date',
} as const

export function DashboardPage() {
  const { state, retry } = useParticipants()
  const filters = useParticipantFilters()
  // The input shows `search` immediately; filtering uses the deferred copy,
  // so React can keep typing responsive and re-filter in the background.
  const deferredSearch = useDeferredValue(filters.search)
  const location = useLocation()
  const linkState: DashboardLinkState = { dashboardSearch: location.search }

  const data = state.status === 'success' ? state.data : null

  const rows = useMemo<ParticipantRow[]>(() => {
    if (!data) return []
    const studyById = new Map(data.studies.map((s) => [s.id, s]))
    return data.participants.flatMap((p) => {
      const study = studyById.get(p.studyId)
      return study ? [toParticipantRow(p, study, DEMO_TODAY)] : []
    })
  }, [data])

  const summary = useMemo(() => getSummary(rows), [rows])

  // Fine to filter and sort everything at 40 rows. For thousands, I'd add
  // list virtualization (render only visible rows) and server-side filtering.
  const visibleRows = useMemo(
    () =>
      sortRows(
        filterRows(rows, {
          search: deferredSearch,
          studyId: filters.studyId,
          status: filters.status,
        }),
        filters.sortBy,
      ),
    [rows, deferredSearch, filters.studyId, filters.status, filters.sortBy],
  )

  const hasActiveFilters =
    filters.search !== '' || filters.studyId !== null || filters.status !== null

  return (
    <div className="space-y-6">
      <title>Participants – Visit Window Tracker</title>
      <div>
        <h1 className="text-2xl font-semibold">Participants</h1>
        <p className="mt-1 text-sm text-slate-600">
          Today (demo date): <time dateTime={DEMO_TODAY}>{formatLongDate(DEMO_TODAY)}</time>
        </p>
      </div>

      {state.status === 'loading' && <LoadingState />}

      {state.status === 'error' && <ErrorState message={state.error.message} onRetry={retry} />}

      {data && data.participants.length === 0 && (
        <EmptyState
          title="No participants yet"
          description="Participants will appear here once they are enrolled in a study."
        />
      )}

      {data && data.participants.length > 0 && (
        <>
          <SummaryCards
            summary={summary}
            activeStatus={filters.status}
            onSelectStatus={filters.setStatus}
          />
          <FilterBar
            studies={data.studies}
            search={filters.search}
            studyId={filters.studyId}
            status={filters.status}
            sortBy={filters.sortBy}
            hasActiveFilters={hasActiveFilters}
            onSearchChange={filters.setSearch}
            onStudyChange={filters.setStudyId}
            onStatusChange={filters.setStatus}
            onSortChange={filters.setSortBy}
            onClear={filters.clearFilters}
          />

          <p aria-live="polite" className="text-sm text-slate-600">
            {visibleRows.length} of {rows.length} participants
          </p>

          {visibleRows.length === 0 ? (
            <EmptyState
              title="No participants match these filters"
              description="Try a different search, or clear the filters to see everyone."
              action={{ label: 'Clear filters', onClick: filters.clearFilters }}
            />
          ) : (
            <>
              <div className="hidden md:block">
                <ParticipantTable
                  rows={visibleRows}
                  linkState={linkState}
                  caption={`Participants, sorted by ${SORT_CAPTIONS[filters.sortBy]}`}
                />
              </div>
              <div className="md:hidden">
                <ParticipantCards rows={visibleRows} linkState={linkState} />
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}

function LoadingState() {
  return (
    <div>
      {/* Skeletons are aria-hidden, so announce loading in words. */}
      <p role="status" className="sr-only">
        Loading participants…
      </p>
      <div className="grid gap-3 sm:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-20" />
        ))}
      </div>
      <div className="mt-6 space-y-2">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-14" />
        ))}
      </div>
    </div>
  )
}
