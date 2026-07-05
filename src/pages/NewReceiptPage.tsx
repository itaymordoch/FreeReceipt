import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getSettings, saveReceiptAndIncrement } from '../db'
import LineItemsTable from '../components/LineItemsTable'
import { computeTotal, today, formatCurrency } from '../utils/receipt'
import DateSpinner from '../components/DateSpinner'
import type { CommonItem, LineItem, PaymentMethod, Recipient } from '../types'

// ponytail: Contact Picker API not in TS lib types
declare global {
  interface Navigator {
    contacts?: {
      select(props: string[], opts?: { multiple?: boolean }): Promise<Array<{ name?: string[]; tel?: string[] }>>
    }
  }
}

const PAYMENT_OPTIONS: { value: PaymentMethod; label: string }[] = [
  { value: 'cash', label: 'מזומן' },
  { value: 'cc', label: 'כרטיס אשראי' },
  { value: 'bit', label: 'ביט' },
  { value: 'paybox', label: 'פייבוקס' },
  { value: 'check', label: 'המחאה' },
  { value: 'wire', label: 'העברה בנקאית' },
]

export default function NewReceiptPage() {
  const navigate = useNavigate()
  const [recipient, setRecipient] = useState<Recipient>({ name: '', address: '', phone: '' })
  const [items, setItems] = useState<LineItem[]>([{ description: '', qty: 1, price: 0 }])
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash')
  const [checkNumber, setCheckNumber] = useState('')
  const [dateOfIssue, setDateOfIssue] = useState(today())
  const [dateOfPayment, setDateOfPayment] = useState('')
  const [dateOfService, setDateOfService] = useState(today())
  const [saving, setSaving] = useState(false)
  const [commonItems, setCommonItems] = useState<CommonItem[]>([])

  useEffect(() => {
    getSettings().then(s => { if (s?.commonItems?.length) setCommonItems(s.commonItems) })
  }, [])

  const addCommonItem = (item: CommonItem) =>
    setItems(prev => {
      const idx = prev.findIndex(i => i.description === item.name)
      if (idx !== -1) {
        return prev.map((i, n) => n === idx ? { ...i, qty: i.qty + 1 } : i)
      }
      return [...prev.filter(i => i.description || i.price), { description: item.name, qty: 1, price: item.price ?? 0 }]
    })

  const total = computeTotal(items)

  const pickContact = async () => {
    if (!navigator.contacts) return
    try {
      const contacts = await navigator.contacts.select(['name', 'tel'], { multiple: false })
      if (contacts[0]) {
        const c = contacts[0]
        setRecipient(r => ({ ...r, name: c.name?.[0] ?? r.name, phone: c.tel?.[0] ?? r.phone }))
      }
    } catch { /* user cancelled */ }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!recipient.name) { alert('נדרש שם לקוח'); return }
    setSaving(true)
    try {
      const id = await saveReceiptAndIncrement({
        dateOfIssue, dateOfPayment, dateOfService,
        recipient, items, totalPrice: total,
        paymentMethod,
        ...(paymentMethod === 'check' && checkNumber ? { checkNumber } : {}),
        createdAt: Date.now(),
      })
      navigate(`/receipt/${id}`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="page-header">
        <button className="btn btn-text" style={{ color: 'white' }} onClick={() => navigate(-1)}>← חזרה</button>
        <h1>קבלה חדשה</h1>
      </div>

      <form className="page" onSubmit={handleSave}>
        <div className="section-title">פרטי מקבל</div>
        <div className="card">
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
            <div style={{ flex: 1 }}>
              <label className="label">שם *</label>
              <input className="input" value={recipient.name} onChange={e => setRecipient(r => ({ ...r, name: e.target.value }))} required />
            </div>
            {navigator.contacts && (
              <button type="button" className="btn btn-text" onClick={pickContact} style={{ marginBottom: 2 }}>📋</button>
            )}
          </div>
          <label className="label">טלפון</label>
          <input className="input" type="tel" value={recipient.phone} onChange={e => setRecipient(r => ({ ...r, phone: e.target.value }))} />
          <label className="label">כתובת</label>
          <input className="input" value={recipient.address} onChange={e => setRecipient(r => ({ ...r, address: e.target.value }))} />
        </div>

        <div className="section-title">פריטים</div>
        <div className="card">
          <LineItemsTable items={items} onChange={setItems} />
          <div style={{ fontWeight: 700, fontSize: '1.1rem', marginTop: 12, textAlign: 'left' }}>
            סה"כ: {formatCurrency(total)}
          </div>
        </div>
        {commonItems.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
            {commonItems.map((item, i) => (
              <button
                key={i}
                type="button"
                className="btn"
                onClick={() => addCommonItem(item)}
                style={{ fontSize: '0.85rem', padding: '6px 14px' }}
              >
                + {item.name}
              </button>
            ))}
          </div>
        )}

        <div className="section-title">תשלום</div>
        <div className="card">
          <label className="label">אמצעי תשלום</label>
          <select className="input" value={paymentMethod} onChange={e => setPaymentMethod(e.target.value as PaymentMethod)}>
            {PAYMENT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          {paymentMethod === 'check' && (
            <>
              <label className="label">מספר המחאה (אופציונלי)</label>
              <input className="input" value={checkNumber} onChange={e => setCheckNumber(e.target.value)} placeholder="מספר המחאה" />
            </>
          )}
        </div>

        <div className="section-title">תאריכים</div>
        <div className="card">
          <label className="label">תאריך הנפקה</label>
          <DateSpinner value={dateOfIssue} onChange={setDateOfIssue} />
          <label className="label">תאריך שירות</label>
          <DateSpinner value={dateOfService} onChange={setDateOfService} />
          <label className="label">תאריך תשלום</label>
          <DateSpinner value={dateOfPayment} onChange={setDateOfPayment} optional />
        </div>

        <button className="btn btn-primary" type="submit" disabled={saving} style={{ width: '100%', marginTop: 8 }}>
          {saving ? 'שומר...' : 'שמור קבלה'}
        </button>
      </form>
    </div>
  )
}
