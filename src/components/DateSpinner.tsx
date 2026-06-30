import { useState } from 'react'
import { formatDate } from '../utils/receipt'

interface Props {
  value: string
  onChange: (iso: string) => void
  optional?: boolean
}

function daysInMonth(y: number, m: number) { return new Date(y, m, 0).getDate() }
function todayISO() { return new Date().toISOString().slice(0, 10) }

function parse(iso: string) {
  if (!iso) { const t = new Date(); return { d: t.getDate(), m: t.getMonth() + 1, y: t.getFullYear() } }
  const [y, m, d] = iso.split('-').map(Number)
  return { d, m, y }
}
function toISO(d: number, m: number, y: number) {
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
}

const YEAR_MIN = 2020
const YEAR_MAX = 2035

export default function DateSpinner({ value, onChange, optional }: Props) {
  const [open, setOpen] = useState(false)
  const { d, m, y } = parse(value || todayISO())
  const maxD = daysInMonth(y, m)

  const setD = (nd: number) => onChange(toISO(nd, m, y))
  const setM = (nm: number) => onChange(toISO(Math.min(d, daysInMonth(y, nm)), nm, y))
  const setY = (ny: number) => onChange(toISO(Math.min(d, daysInMonth(ny, m)), m, ny))

  const displayLabel = value ? formatDate(value) : optional ? '+ הוסף תאריך' : formatDate(todayISO())

  const handleOpen = () => {
    if (!value && !optional) onChange(todayISO())
    if (!value && optional) onChange(todayISO())
    setOpen(true)
  }

  return (
    <>
      <button type="button" onClick={handleOpen}
        style={{
          width: '100%', padding: '10px 14px', background: '#FFFEFB',
          border: value || !optional ? '1px solid #D9D1C4' : '1px dashed #D9D1C4',
          borderRadius: 8, cursor: 'pointer', textAlign: 'right',
          color: value ? '#1C2B3A' : '#7A7068', fontSize: '1rem',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
        <span>{displayLabel}</span>
        {optional && value && (
          <span onClick={e => { e.stopPropagation(); onChange('') }}
            style={{ color: '#d32f2f', fontSize: '0.85rem', padding: '0 4px' }}>✕</span>
        )}
      </button>

      {open && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
          {/* backdrop */}
          <div onClick={() => setOpen(false)}
            style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)' }} />

          {/* sheet */}
          <div style={{
            position: 'relative', background: '#FFFEFB', borderRadius: '20px 20px 0 0',
            padding: '20px 24px 36px', boxShadow: '0 -4px 24px rgba(0,0,0,0.15)',
          }}>
            {/* handle */}
            <div style={{ width: 40, height: 4, background: '#D9D1C4', borderRadius: 2, margin: '0 auto 20px' }} />

            <SliderRow label="יום" value={d} min={1} max={maxD} onChange={setD} />
            <SliderRow label="חודש" value={m} min={1} max={12} onChange={setM} />
            <SliderRow label="שנה" value={y} min={YEAR_MIN} max={YEAR_MAX} onChange={setY} />

            <button type="button" onClick={() => setOpen(false)}
              style={{
                marginTop: 20, width: '100%', padding: '13px', background: '#1C2B3A',
                color: '#F5F2EA', border: 'none', borderRadius: 12, fontSize: '1rem',
                fontWeight: 700, cursor: 'pointer',
              }}>
              אישור
            </button>
          </div>
        </div>
      )}
    </>
  )
}

function SliderRow({ label, value, min, max, onChange }: {
  label: string, value: number, min: number, max: number, onChange: (v: number) => void
}) {
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
        <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#7A7068', letterSpacing: '0.04em', textTransform: 'uppercase' }}>{label}</span>
        <span style={{ fontSize: '1.1rem', fontWeight: 700, color: '#1C2B3A', minWidth: 40, textAlign: 'center' }}>
          {String(value).padStart(2, '0')}
        </span>
      </div>
      <input type="range" min={min} max={max} value={value}
        onChange={e => onChange(Number(e.target.value))}
        style={{ width: '100%', height: 6, accentColor: '#1C2B3A', cursor: 'pointer' }} />
    </div>
  )
}
