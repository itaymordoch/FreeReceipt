import { describe, it, expect } from 'vitest'
import { nextReceiptNumber } from './db'
import type { Receipt } from './types'

const receipt = (dateOfIssue: string, receiptNumber: number): Receipt =>
  ({ dateOfIssue, receiptNumber } as Receipt)

describe('nextReceiptNumber', () => {
  it('is <yy><mm><1> when the month is empty', () => {
    expect(nextReceiptNumber([], '2026-02-10')).toBe(26021)
  })
  it('is latest receipt index + 1 when the month has entries', () => {
    const existing = [receipt('2026-02-01', 26021), receipt('2026-02-05', 26022)]
    expect(nextReceiptNumber(existing, '2026-02-10')).toBe(26023)
  })
  it('keeps incrementing past the latest even after a gap (deleted receipt)', () => {
    const existing = [receipt('2026-02-01', 26021), receipt('2026-02-05', 260210)]
    expect(nextReceiptNumber(existing, '2026-02-10')).toBe(260211)
  })
  it('ignores receipts from other months', () => {
    const existing = [receipt('2026-01-15', 26019), receipt('2025-02-01', 25021)]
    expect(nextReceiptNumber(existing, '2026-02-10')).toBe(26021)
  })
})
