import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useAsync } from './useAsync'

/** A promise we resolve or reject by hand, so tests control timing exactly. */
function deferred<T>() {
  let resolve!: (value: T) => void
  let reject!: (error: unknown) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

describe('useAsync', () => {
  it('starts loading, then succeeds with the data', async () => {
    const request = deferred<string>()
    const { result } = renderHook(() => useAsync(() => request.promise, []))

    expect(result.current.state).toEqual({ status: 'loading' })
    await act(async () => request.resolve('hello'))
    expect(result.current.state).toEqual({ status: 'success', data: 'hello' })
  })

  it('goes to error when the promise rejects', async () => {
    const request = deferred<string>()
    const { result } = renderHook(() => useAsync(() => request.promise, []))

    await act(async () => request.reject(new Error('boom')))
    expect(result.current.state).toEqual({ status: 'error', error: new Error('boom') })
  })

  it('retry re-runs the request and can recover from an error', async () => {
    const fn = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error('boom'))
      .mockResolvedValueOnce('recovered')
    const { result } = renderHook(() => useAsync(fn, []))

    await act(async () => {})
    expect(result.current.state.status).toBe('error')

    await act(async () => result.current.retry())
    expect(fn).toHaveBeenCalledTimes(2)
    expect(result.current.state).toEqual({ status: 'success', data: 'recovered' })
  })

  it('ignores a slow earlier request that finishes after a newer one', async () => {
    const slow = deferred<string>()
    const fast = deferred<string>()
    const requests: Record<string, Promise<string>> = { a: slow.promise, b: fast.promise }

    const { result, rerender } = renderHook(({ id }) => useAsync(() => requests[id], [id]), {
      initialProps: { id: 'a' },
    })
    rerender({ id: 'b' }) // deps change while "a" is still in flight

    await act(async () => fast.resolve('result for b'))
    await act(async () => slow.resolve('stale result for a'))

    expect(result.current.state).toEqual({ status: 'success', data: 'result for b' })
  })

  it('setData replaces the data without refetching', async () => {
    const fn = vi.fn(() => Promise.resolve('original'))
    const { result } = renderHook(() => useAsync(fn, []))
    await act(async () => {})

    act(() => result.current.setData('updated'))

    expect(result.current.state).toEqual({ status: 'success', data: 'updated' })
    expect(fn).toHaveBeenCalledTimes(1)
  })
})
