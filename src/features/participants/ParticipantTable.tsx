import { Link } from 'react-router'
import { StatusBadge } from '../../components/StatusBadge'
import { formatDaysUntil, formatWindow } from '../../domain/format'
import type { ParticipantRow } from '../../domain/participantList'
import type { DashboardLinkState } from '../../navigation'

type ParticipantTableProps = {
  rows: ParticipantRow[]
  caption: string
  linkState: DashboardLinkState
}

const th = 'px-4 py-2 text-left text-xs font-semibold tracking-wide text-slate-600 uppercase'
const td = 'px-4 py-3 align-top text-sm'

export function ParticipantTable({ rows, caption, linkState }: ParticipantTableProps) {
  return (
    // The wrapper scrolls sideways if a long name or ID doesn't fit, instead
    // of the table clipping it.
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
      <table className="w-full border-collapse">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-slate-50">
          <tr>
            <th scope="col" className={th}>
              Participant
            </th>
            <th scope="col" className={th}>
              Study
            </th>
            <th scope="col" className={th}>
              Next visit
            </th>
            <th scope="col" className={th}>
              Status
            </th>
            <th scope="col" className={th}>
              Window closes
            </th>
            <th scope="col" className={`${th} text-right`}>
              Open AEs
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {rows.map((row) => (
            <tr key={row.id}>
              <td className={td}>
                <Link
                  to={`/participants/${row.id}`}
                  state={linkState}
                  className="font-medium text-blue-700 underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-blue-600"
                >
                  {row.name}
                </Link>
                <div className="text-slate-500">{row.id}</div>
              </td>
              <td className={td}>{row.studyName}</td>
              <td className={td}>
                {row.nextVisit ? (
                  <>
                    <div>{row.nextVisit.name}</div>
                    <div className="text-slate-500">
                      {formatWindow(row.nextVisit.windowStart, row.nextVisit.windowEnd)}
                    </div>
                  </>
                ) : (
                  'All visits done'
                )}
              </td>
              <td className={td}>
                <StatusBadge status={row.status} />
              </td>
              <td className={td}>{formatDaysUntil(row.daysUntilWindowCloses)}</td>
              <td className={`${td} text-right tabular-nums`}>{row.openAdverseEvents}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
