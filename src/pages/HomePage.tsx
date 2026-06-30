import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getAllReceipts, getSettings } from '../db'
import { exportBatchAsPdf } from '../utils/export'
import { formatCurrency, formatDate } from '../utils/receipt'
import type { Receipt, Settings } from '../types'

export default function HomePage({ hasSettings = true }: { hasSettings?: boolean }) {
  const navigate = useNavigate()
  const [receipts, setReceipts] = useState<Receipt[]>([])
  const [settings, setSettings] = useState<Settings | null>(null)
  const [selectMode, setSelectMode] = useState(false)
  const [selected, setSelected] = useState<Set<number>>(new Set())
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    Promise.all([getAllReceipts(), getSettings()]).then(([r, s]) => {
      setReceipts(r)
      if (s) setSettings(s)
    })
  }, [])

  const toggle = (id: number) =>
    setSelected(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })

  const allSelected = receipts.length > 0 && selected.size === receipts.length
  const toggleAll = () => setSelected(allSelected ? new Set() : new Set(receipts.map(r => r.id!)))

  const handleBatchExport = async () => {
    if (!settings || selected.size === 0) return
    setExporting(true)
    try {
      await exportBatchAsPdf(receipts.filter(r => selected.has(r.id!)), settings)
    } finally {
      setExporting(false)
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>קבלות</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          {receipts.length > 0 && (
            <button className="btn btn-text" style={{ color: 'white' }}
              onClick={() => { setSelectMode(m => !m); setSelected(new Set()) }}>
              {selectMode ? 'ביטול' : 'בחר'}
            </button>
          )}
          <button className="btn btn-text" style={{ color: 'white', fontSize: '1.2rem' }}
            onClick={() => navigate('/settings')}>⚙️</button>
        </div>
      </div>

      {selectMode && (
        <div style={{ background: '#e8f0fe', padding: '10px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button className="btn btn-primary" onClick={handleBatchExport} disabled={selected.size === 0 || exporting}>
            {exporting ? 'מייצא...' : `ייצא PDF (${selected.size})`}
          </button>
          <button className="btn btn-text" onClick={toggleAll}>
            {allSelected ? 'בטל בחירה' : 'בחר הכל'}
          </button>
        </div>
      )}

      <div className="page">
        {!hasSettings && (
          <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#FFF8EC', borderColor: '#E4C97A' }}>
            <span style={{ fontSize: '0.9rem', color: '#7A5A00' }}>הגדר את פרטי העסק לפני שמירת קבלות</span>
            <button className="btn btn-primary" onClick={() => navigate('/settings')} style={{ fontSize: '0.85rem', padding: '6px 12px', flexShrink: 0 }}>הגדרות</button>
          </div>
        )}
        {receipts.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#888', marginTop: 60 }}>
            <div style={{ fontSize: '3rem', marginBottom: 12 }}>🧾</div>
            <div>אין קבלות עדיין</div>
            <div style={{ fontSize: '0.9rem', marginTop: 4 }}>לחץ + כדי ליצור קבלה חדשה</div>
          </div>
        ) : (
          receipts.map(r => (
            <div key={r.id} className="card"
              style={{
                cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12,
                borderRight: selectMode && selected.has(r.id!) ? '4px solid #1a73e8' : '4px solid transparent',
              }}
              onClick={() => selectMode ? toggle(r.id!) : navigate(`/receipt/${r.id}`)}>
              {selectMode && (
                <input type="checkbox" checked={selected.has(r.id!)}
                  onChange={() => toggle(r.id!)} onClick={e => e.stopPropagation()}
                  style={{ width: 20, height: 20 }} />
              )}
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700 }}>{r.recipient.name}</div>
                <div style={{ fontSize: '0.85rem', color: '#555' }}>
                  קבלה #{r.receiptNumber} · {formatDate(r.dateOfIssue)}
                </div>
              </div>
              <div style={{ fontWeight: 700, color: '#1a73e8' }}>{formatCurrency(r.totalPrice)}</div>
            </div>
          ))
        )}
      </div>

      {!selectMode && hasSettings && (
        <button className="fab" onClick={() => navigate('/new')}>+</button>
      )}
    </div>
  )
}
