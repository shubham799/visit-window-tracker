import { Link } from 'react-router'
import { StatusBadge, type BadgeStatus } from '../../components/StatusBadge'
import { formatMediumDate } from '../../domain/format'
import type { Participant, Study } from '../../domain/types'

type ParticipantHeaderProps = {
  participant: Participant
  study: Study
  status: BadgeStatus
  backHref: string
}

export function ParticipantHeader({
  participant,
  study,
  status,
  backHref,
}: ParticipantHeaderProps) {
  return (
    <div>
      <Link
        to={backHref}
        className="inline-flex min-h-11 items-center text-sm font-medium text-blue-700 underline-offset-2 md:min-h-0 hover:underline focus-visible:outline-2 focus-visible:outline-blue-600"
      >
        ← Back to participants
      </Link>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="min-w-0 text-2xl font-semibold wrap-break-word">{participant.name}</h1>
        <StatusBadge status={status} />
      </div>
      <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm text-slate-600">
        <div className="flex gap-1">
          <dt>ID:</dt>
          <dd className="min-w-0 font-medium wrap-break-word text-slate-900">{participant.id}</dd>
        </div>
        <div className="flex gap-1">
          <dt>Study:</dt>
          <dd className="font-medium text-slate-900">
            {study.name} ({study.therapeuticArea})
          </dd>
        </div>
        <div className="flex gap-1">
          <dt>Day 0:</dt>
          <dd className="font-medium text-slate-900">
            <time dateTime={participant.day0Date}>{formatMediumDate(participant.day0Date)}</time>
          </dd>
        </div>
      </dl>
    </div>
  )
}
