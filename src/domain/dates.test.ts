import { describe, expect, it } from 'vitest'
import { addDays, compareDates, diffInDays } from './dates'

describe('addDays', () => {
  it('adds days within a month', () => {
    expect(addDays('2026-12-01', 14)).toBe('2026-12-15')
  })

  it('crosses a month boundary', () => {
    expect(addDays('2026-01-30', 3)).toBe('2026-02-02')
  })

  it('crosses a year boundary', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02')
  })

  it('handles leap years', () => {
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29')
    expect(addDays('2027-02-28', 1)).toBe('2027-03-01')
  })

  it('goes backwards with negative days', () => {
    expect(addDays('2027-01-01', -1)).toBe('2026-12-31')
  })

  it('is not shifted by a daylight-saving change', () => {
    // US and EU clocks change in late March / early November.
    expect(addDays('2026-03-28', 2)).toBe('2026-03-30')
    expect(addDays('2026-11-01', 1)).toBe('2026-11-02')
  })

  it('rejects malformed dates', () => {
    expect(() => addDays('12/01/2026', 1)).toThrow()
  })
})

describe('diffInDays', () => {
  it('counts calendar days from the second date to the first', () => {
    expect(diffInDays('2026-12-15', '2026-12-01')).toBe(14)
    expect(diffInDays('2026-12-01', '2026-12-15')).toBe(-14)
    expect(diffInDays('2026-12-01', '2026-12-01')).toBe(0)
  })

  it('counts across a year boundary', () => {
    expect(diffInDays('2027-01-02', '2026-12-30')).toBe(3)
  })
})

describe('compareDates', () => {
  it('orders dates', () => {
    expect(compareDates('2026-12-01', '2026-12-02')).toBe(-1)
    expect(compareDates('2026-12-02', '2026-12-02')).toBe(0)
    expect(compareDates('2027-01-01', '2026-12-31')).toBe(1)
  })
})
