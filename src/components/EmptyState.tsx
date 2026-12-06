import type { ReactNode } from 'react'

type EmptyStateProps = {
  title: string
  description: string
  action?: { label: string; onClick: () => void }
  /** Anything else to show below, e.g. a link. */
  children?: ReactNode
}

export function EmptyState({ title, description, action, children }: EmptyStateProps) {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 px-6 py-10 text-center">
      <h2 className="text-base font-semibold text-slate-900">{title}</h2>
      <p className="mt-1 text-sm text-slate-600">{description}</p>
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="mt-4 rounded-md border border-slate-500 bg-white min-h-11 px-3 py-1.5 md:min-h-0 text-sm font-medium text-slate-900 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          {action.label}
        </button>
      )}
      {children}
    </div>
  )
}
