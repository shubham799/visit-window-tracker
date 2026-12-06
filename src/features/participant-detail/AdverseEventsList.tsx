import type { AdverseEvent } from '../../domain/types'

const SEVERITY_LABEL: Record<AdverseEvent['severity'], string> = {
  mild: 'Mild',
  moderate: 'Moderate',
  severe: 'Severe',
}

export function AdverseEventsList({ events }: { events: AdverseEvent[] }) {
  if (events.length === 0) {
    return <p className="text-sm text-slate-600">No adverse events recorded.</p>
  }
  // Open events first; otherwise keep the recorded order (sort is stable).
  const sorted = [...events].sort((a, b) => Number(b.isOpen) - Number(a.isOpen))

  return (
    <ul className="space-y-2">
      {sorted.map((ae) => (
        <li key={ae.id} className="rounded-lg border border-slate-200 bg-white p-3 text-sm">
          <p className="font-medium">{ae.description}</p>
          <p className="mt-1 text-slate-600">
            Severity:{' '}
            <span className="font-medium text-slate-900">{SEVERITY_LABEL[ae.severity]}</span>
            {' · '}
            {ae.isOpen ? (
              <span className="font-medium text-red-800">Open</span>
            ) : (
              <span>Closed</span>
            )}
          </p>
        </li>
      ))}
    </ul>
  )
}
