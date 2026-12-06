import { describe, expect, it } from 'vitest'
import {
  formatDaysUntil,
  formatLongDate,
  formatMediumDate,
  formatShortDate,
  formatWindow,
} from './format'

describe('format', () => {
  it('formats dates without timezone shifts', () => {
    expect(formatShortDate('2026-12-13')).toBe('13 Dec')
    expect(formatLongDate('2026-12-07')).toBe('Monday, 7 December 2026')
    expect(formatMediumDate('2026-11-21')).toBe('21 Nov 2026')
  })

  it('formats a window, collapsing an exact-day window', () => {
    expect(formatWindow('2026-12-13', '2026-12-17')).toBe('13 Dec – 17 Dec')
    expect(formatWindow('2026-12-01', '2026-12-01')).toBe('1 Dec')
  })

  it('formats days until a window closes', () => {
    expect(formatDaysUntil(2)).toBe('in 2 days')
    expect(formatDaysUntil(1)).toBe('in 1 day')
    expect(formatDaysUntil(0)).toBe('today')
    expect(formatDaysUntil(-1)).toBe('1 day ago')
    expect(formatDaysUntil(-3)).toBe('3 days ago')
    expect(formatDaysUntil(null)).toBe('—')
  })
})
