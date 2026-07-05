import { describe, it, expect } from 'vitest'
import { computeTotal, formatCurrency, formatDate, formatDateShort, today } from './receipt'

describe('computeTotal', () => {
  it('sums qty × price', () => {
    expect(computeTotal([
      { description: 'a', qty: 2, price: 100 },
      { description: 'b', qty: 1, price: 50 },
    ])).toBe(250)
  })
  it('returns 0 for empty items', () => {
    expect(computeTotal([])).toBe(0)
  })
  it('handles fractional prices', () => {
    expect(computeTotal([{ description: 'a', qty: 3, price: 10.5 }])).toBeCloseTo(31.5)
  })
})

describe('formatCurrency', () => {
  it('prepends ₪', () => {
    expect(formatCurrency(100).startsWith('₪')).toBe(true)
  })
})

describe('formatDate', () => {
  it('returns empty string for empty input', () => {
    expect(formatDate('')).toBe('')
  })
  it('returns a non-empty string for a valid ISO date', () => {
    expect(formatDate('2026-06-30').length).toBeGreaterThan(0)
  })
})

describe('formatDateShort', () => {
  it('returns empty string for empty input', () => {
    expect(formatDateShort('')).toBe('')
  })
  it('formats as dd-mm-yy', () => {
    expect(formatDateShort('2026-02-05')).toBe('05-02-26')
  })
})

describe('today', () => {
  it('returns ISO date string of today', () => {
    expect(today()).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})
