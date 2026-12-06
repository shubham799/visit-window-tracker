import { Link } from 'react-router'
import { StatusBadge } from '../../components/StatusBadge'
import { formatDaysUntil, formatWindow } from '../../domain/format'
import type { ParticipantRow } from '../../domain/participantList'
import type { DashboardLinkState } from '../../navigation'

/** Narrow-screen version of ParticipantTable: same data, stacked. */
export function ParticipantCards({
  rows,
  linkState,
}: {
  rows: ParticipantRow[]
  linkState: DashboardLinkState
}) {
  return (
    <ul className="space-y-3">
      {rows.map((row) => (
        <li key={row.id} className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 wrap-break-word">
              <Link
                to={`/participants/${row.id}`}
                state={linkState}
                className="font-medium text-blue-700 underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-blue-600"
              >
                {row.name}
              </Link>
              <div className="text-sm text-slate-500">
                {row.id} · {row.studyName}
              </div>
            </div>
            <StatusBadge status={row.status} />
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            <div className="col-span-2">
              <dt className="text-slate-500">Next visit</dt>
              <dd>
                {row.nextVisit
                  ? `${row.nextVisit.name}, ${formatWindow(row.nextVisit.windowStart, row.nextVisit.windowEnd)}`
                  : 'All visits done'}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Window closes</dt>
              <dd>{formatDaysUntil(row.daysUntilWindowCloses)}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Open AEs</dt>
              <dd className="tabular-nums">{row.openAdverseEvents}</dd>
            </div>
          </dl>
        </li>
      ))}
    </ul>
  )
}
