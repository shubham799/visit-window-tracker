type ErrorStateProps = {
  message: string
  onRetry: () => void
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    // role="alert" makes screen readers announce the error as soon as it appears.
    <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-6 py-6">
      <h2 className="text-base font-semibold text-red-900">Something went wrong</h2>
      <p className="mt-1 text-sm text-red-800">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 rounded-md bg-red-700 min-h-11 px-3 py-1.5 md:min-h-0 text-sm font-medium text-white hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
      >
        Try again
      </button>
    </div>
  )
}
