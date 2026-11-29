import { describe, expect, it } from 'vitest'
import { dayAndMonthName } from '../../src/copy/formats'

const TODAY = '2026-11-28'

describe('dayAndMonthName', () => {
  it('writes the day and the month name for a day in this year', () => {
    expect(dayAndMonthName('2026-11-14', TODAY)).toBe('14 בנובמבר')
  })

  it('adds the year for a day in another year', () => {
    expect(dayAndMonthName('2025-11-14', TODAY)).toBe('14 בנובמבר 2025')
  })
})
