import type { LineItem } from '../types'

export function computeTotal(items: LineItem[]): number {
  return items.reduce((sum, item) => sum + item.qty * item.price, 0)
}

export function formatCurrency(amount: number): string {
  return `₪${amount.toLocaleString('he-IL')}`
}

export function today(): string {
  return new Date().toISOString().slice(0, 10)
}

export function formatDate(iso: string): string {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('he-IL')
}
