import type { ParticipantStatus, SortBy } from '../../domain/participantList'
import type { Study } from '../../domain/types'

type FilterBarProps = {
  studies: Study[]
  search: string
  studyId: string | null
  status: ParticipantStatus | null
  sortBy: SortBy
  hasActiveFilters: boolean
  onSearchChange: (value: string) => void
  onStudyChange: (value: string | null) => void
  onStatusChange: (value: ParticipantStatus | null) => void
  onSortChange: (value: SortBy) => void
  onClear: () => void
}

const STATUS_LABELS: Record<ParticipantStatus, string> = {
  overdue: 'Overdue',
  due: 'Due now',
  upcoming: 'Upcoming',
  complete: 'Complete',
}

const SORT_LABELS: Record<SortBy, string> = {
  urgency: 'Most urgent first',
  name: 'Name (A–Z)',
  nextVisit: 'Next visit date',
}

const labelClass = 'block text-sm font-medium text-slate-700'
const controlClass =
  'mt-1 block w-full rounded-md border border-slate-500 bg-white min-h-11 px-3 py-2 text-sm md:min-h-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600'

export function FilterBar(props: FilterBarProps) {
  return (
    <div
      role="search"
      aria-label="Filter participants"
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto] lg:items-end"
    >
      <div>
        <label htmlFor="filter-search" className={labelClass}>
          Search
        </label>
        <input
          id="filter-search"
          type="search"
          placeholder="Name or ID"
          value={props.search}
          onChange={(e) => props.onSearchChange(e.target.value)}
          className={`${controlClass} placeholder:text-slate-500`}
        />
      </div>
      <div>
        <label htmlFor="filter-study" className={labelClass}>
          Study
        </label>
        {/* "" stands for "all" in the select; the app uses null. */}
        <select
          id="filter-study"
          value={props.studyId ?? ''}
          onChange={(e) => props.onStudyChange(e.target.value || null)}
          className={controlClass}
        >
          <option value="">All studies</option>
          {props.studies.map((study) => (
            <option key={study.id} value={study.id}>
              {study.name} ({study.therapeuticArea})
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="filter-status" className={labelClass}>
          Status
        </label>
        <select
          id="filter-status"
          value={props.status ?? ''}
          onChange={(e) =>
            props.onStatusChange((e.target.value || null) as ParticipantStatus | null)
          }
          className={controlClass}
        >
          <option value="">All statuses</option>
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="filter-sort" className={labelClass}>
          Sort by
        </label>
        <select
          id="filter-sort"
          value={props.sortBy}
          onChange={(e) => props.onSortChange(e.target.value as SortBy)}
          className={controlClass}
        >
          {Object.entries(SORT_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      {props.hasActiveFilters && (
        <button
          type="button"
          onClick={props.onClear}
          className="min-h-11 rounded-md px-3 py-2 text-sm md:min-h-0 font-medium text-blue-700 underline hover:text-blue-900 focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          Clear filters
        </button>
      )}
    </div>
  )
}
