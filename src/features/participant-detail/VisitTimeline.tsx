import { StatusBadge } from '../../components/StatusBadge'
import { formatMediumDate, formatShortDate, formatWindow } from '../../domain/format'
import type {
  CompletedVisit,
  IsoDate,
  VisitDefinition,
  VisitStatus,
  VisitWindow,
} from '../../domain/types'
import { visitItemId } from './visitItemId'

export type TimelineVisit = {
  visit: VisitDefinition
  window: VisitWindow
  status: VisitStatus
  completed: CompletedVisit | undefined
}

type VisitTimelineProps = {
  visits: TimelineVisit[]
  onMarkCompleted: (visit: VisitDefinition, opener: HTMLButtonElement) => void
}

export function VisitTimeline({ visits, onMarkCompleted }: VisitTimelineProps) {
  return (
    <ol className="space-y-3">
      {visits.map(({ visit, window, status, completed }) => (
        <li
          key={visit.id}
          id={visitItemId(visit.id)}
          // Named by its heading, so focus landing here (after completing a
          // visit) announces which visit it is.
          aria-labelledby={`${visitItemId(visit.id)}-name`}
          tabIndex={-1}
          className="rounded-lg border border-slate-200 bg-white p-4 focus:outline-2 focus:outline-blue-600"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 id={`${visitItemId(visit.id)}-name`} className="font-semibold">
                {visit.name}
              </h3>
              <p className="text-sm text-slate-600">
                Day {visit.targetDay} · target <DateText date={window.targetDate} />
              </p>
            </div>
            <StatusBadge status={status} />
          </div>
          <p className="mt-2 text-sm text-slate-700">
            Window: {formatWindow(window.windowStart, window.windowEnd)}
          </p>
          {completed && (
            <p className="mt-1 text-sm text-slate-700">
              Completed{' '}
              <time dateTime={completed.completedDate}>
                {formatMediumDate(completed.completedDate)}
              </time>
            </p>
          )}
          {(status === 'due' || status === 'overdue') && (
            <button
              type="button"
              onClick={(e) => onMarkCompleted(visit, e.currentTarget)}
              className="mt-3 rounded-md bg-slate-900 min-h-11 px-3 py-1.5 md:min-h-0 text-sm font-medium text-white hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              {/* Visible text stays short; screen readers hear "Mark Visit 3 completed". */}
              Mark <span className="sr-only">{visit.name}</span> completed
            </button>
          )}
        </li>
      ))}
    </ol>
  )
}

function DateText({ date }: { date: IsoDate }) {
  return <time dateTime={date}>{formatShortDate(date)}</time>
}
