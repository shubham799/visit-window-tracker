import type { ParticipantStatus, Summary } from '../../domain/participantList'

type SummaryCardsProps = {
  summary: Summary
  activeStatus: ParticipantStatus | null
  onSelectStatus: (status: ParticipantStatus | null) => void
}

const cardClass = 'rounded-lg border bg-white px-4 py-3 text-left'
const buttonClass = `${cardClass} hover:border-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 aria-pressed:border-slate-900 aria-pressed:ring-1 aria-pressed:ring-slate-900`

export function SummaryCards({ summary, activeStatus, onSelectStatus }: SummaryCardsProps) {
  // Clicking the active card again removes its filter.
  const toggle = (status: ParticipantStatus) =>
    onSelectStatus(activeStatus === status ? null : status)

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <button
        type="button"
        aria-pressed={activeStatus === 'overdue'}
        onClick={() => toggle('overdue')}
        className={`${buttonClass} border-slate-200`}
      >
        <CardContent count={summary.overdue} label="Overdue visits" countClass="text-red-700" />
      </button>
      <button
        type="button"
        aria-pressed={activeStatus === 'due'}
        onClick={() => toggle('due')}
        className={`${buttonClass} border-slate-200`}
      >
        <CardContent count={summary.dueNow} label="Due now" countClass="text-amber-800" />
      </button>
      {/* Not a filter, so not a button. */}
      <div className={`${cardClass} border-slate-200`}>
        <CardContent
          count={summary.openAdverseEvents}
          label="Open adverse events"
          countClass="text-slate-900"
        />
      </div>
    </div>
  )
}

function CardContent({
  count,
  label,
  countClass,
}: {
  count: number
  label: string
  countClass: string
}) {
  return (
    <>
      <span className={`block text-2xl font-semibold ${countClass}`}>{count}</span>
      <span className="block text-sm text-slate-600">{label}</span>
    </>
  )
}
