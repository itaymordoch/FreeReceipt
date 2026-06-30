import { openDB } from 'idb'
import type { IDBPDatabase, DBSchema } from 'idb'
import type { Receipt, Settings } from './types'

interface AppDB extends DBSchema {
  receipts: { key: number; value: Receipt }
  settings: { key: string; value: Settings }
}

let _db: IDBPDatabase<AppDB> | null = null

async function db(): Promise<IDBPDatabase<AppDB>> {
  if (!_db) {
    _db = await openDB<AppDB>('receipt-app', 1, {
      upgrade(d) {
        d.createObjectStore('receipts', { keyPath: 'id', autoIncrement: true })
        d.createObjectStore('settings')
      },
    })
  }
  return _db
}

export async function getSettings(): Promise<Settings | undefined> {
  return (await db()).get('settings', 'config')
}

export async function saveSettings(s: Settings): Promise<void> {
  await (await db()).put('settings', s, 'config')
}

export async function getAllReceipts(): Promise<Receipt[]> {
  const all = await (await db()).getAll('receipts')
  return all.sort((a, b) => b.createdAt - a.createdAt)
}

export async function getReceiptById(id: number): Promise<Receipt | undefined> {
  return (await db()).get('receipts', id)
}

export async function updateReceipt(id: number, data: Omit<Receipt, 'id'>): Promise<void> {
  await (await db()).put('receipts', { ...data, id })
}

export async function deleteReceipt(id: number): Promise<void> {
  await (await db()).delete('receipts', id)
}

export async function saveReceiptAndIncrement(
  data: Omit<Receipt, 'id' | 'receiptNumber'>
): Promise<number> {
  const d = await db()
  const settings = await d.get('settings', 'config')
  if (!settings) throw new Error('Settings missing')
  const receiptNumber = settings.nextReceiptNumber
  const tx = d.transaction(['receipts', 'settings'], 'readwrite')
  const id = await tx.objectStore('receipts').add({ ...data, receiptNumber } as Receipt)
  await tx.objectStore('settings').put(
    { ...settings, nextReceiptNumber: receiptNumber + 1 },
    'config'
  )
  await tx.done
  return id as number
}
