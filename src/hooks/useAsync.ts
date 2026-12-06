/**
 * Runs an async function and tracks its loading / error / success state.
 *
 * Why not TanStack Query? This app has one data source and no need for
 * caching, background refetching or request deduplication, so a ~50-line
 * hook covers it and keeps dependencies low. If the app grew to many
 * endpoints or needed caching, I would switch to TanStack Query.
 */
import { useCallback, useEffect, useReducer, useState, type DependencyList } from 'react'

export type AsyncState<T> =
  { status: 'loading' } | { status: 'error'; error: Error } | { status: 'success'; data: T }

type Action<T> =
  | { type: 'start' }
  | { type: 'resolve'; data: T }
  | { type: 'reject'; error: Error }
  | { type: 'set'; data: T }

// Every action fully replaces the state, so the previous state is never read.
function reducer<T>(_state: AsyncState<T>, action: Action<T>): AsyncState<T> {
  switch (action.type) {
    case 'start':
      return { status: 'loading' }
    case 'resolve':
    case 'set':
      return { status: 'success', data: action.data }
    case 'reject':
      return { status: 'error', error: action.error }
  }
}

function toError(value: unknown): Error {
  return value instanceof Error ? value : new Error(String(value))
}

/**
 * `deps` work like useEffect's: the request re-runs when any of them change,
 * so list every value `fn` uses (e.g. a participant id).
 */
export function useAsync<T>(fn: () => Promise<T>, deps: DependencyList) {
  const [state, dispatch] = useReducer(reducer<T>, { status: 'loading' })
  // Bumping this re-runs the effect below, which is how retry works.
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    // Race condition: if deps change (or the component unmounts) while a
    // request is in flight, a new request starts. The old one may still
    // finish later, even after the new one, and would overwrite newer
    // data with stale data. Each run gets its own `ignore` flag, and the
    // cleanup sets it when the run is superseded, so late results are
    // dropped. (The mock API can't be cancelled, so no AbortController.)
    let ignore = false
    dispatch({ type: 'start' })
    fn().then(
      (data) => {
        if (!ignore) dispatch({ type: 'resolve', data })
      },
      (error: unknown) => {
        if (!ignore) dispatch({ type: 'reject', error: toError(error) })
      },
    )
    return () => {
      ignore = true
    }
    // The caller owns the dependency list, exactly as with useEffect itself.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])
  /** Replace the data without refetching (used for optimistic updates). */
  const setData = useCallback((data: T) => dispatch({ type: 'set', data }), [])

  return { state, retry, setData }
}
