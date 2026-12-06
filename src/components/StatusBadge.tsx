import type { ParticipantStatus } from '../domain/participantList'
import type { VisitStatus } from '../domain/types'

export type BadgeStatus = VisitStatus | ParticipantStatus

// The label always carries the meaning; color only reinforces it.
// Every pair is a -100 background with -700/-800 text: 6.4:1 contrast or
// better, above the WCAG AA 4.5:1 minimum for normal text.
const STYLES: Record<BadgeStatus, { label: string; className: string }> = {
  overdue: { label: 'Overdue', className: 'bg-red-100 text-red-800' },
  due: { label: 'Due', className: 'bg-amber-100 text-amber-800' },
  upcoming: { label: 'Upcoming', className: 'bg-slate-100 text-slate-700' },
  completed_in_window: {
    label: 'Completed (in window)',
    className: 'bg-green-100 text-green-800',
  },
  completed_out_of_window: {
    label: 'Completed (out of window)',
    className: 'bg-orange-100 text-orange-800',
  },
  complete: { label: 'Complete', className: 'bg-gray-100 text-gray-700' },
}

export function StatusBadge({ status }: { status: BadgeStatus }) {
  const { label, className } = STYLES[status]
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ${className}`}
    >
      {label}
    </span>
  )
}
