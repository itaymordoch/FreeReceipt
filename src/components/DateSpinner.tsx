import { useState, useEffect, useRef } from 'react'
import { formatDate } from '../utils/receipt'

interface Props {
  value: string
  onChange: (iso: string) => void
  optional?: boolean
}

const ITEM_H = 44
const YEAR_MIN = 2020
const YEAR_MAX = 2035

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

function PickerColumn({ items, index, onChange }: {
  items: string[], index: number, onChange: (i: number) => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const userScrolling = useRef(false)
  const timer = useRef(0)

  useEffect(() => {
    ref.current?.scrollTo({ top: index * ITEM_H })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (userScrolling.current) return
    ref.current?.scrollTo({ top: index * ITEM_H, behavior: 'smooth' })
  }, [index])

  const onScroll = () => {
    userScrolling.current = true
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      userScrolling.current = false
      if (!ref.current) return
      const i = Math.max(0, Math.min(Math.round(ref.current.scrollTop / ITEM_H), items.length - 1))
      onChange(i)
      ref.current.scrollTo({ top: i * ITEM_H, behavior: 'smooth' })
    }, 120)
  }

  return (
    <div style={{ position: 'relative', flex: 1, height: ITEM_H * 5, overflow: 'hidden' }}>
      <div style={{
        position: 'absolute', top: ITEM_H * 2, height: ITEM_H, left: 4, right: 4,
        borderRadius: 8, background: 'rgba(28,43,58,0.07)',
        borderTop: '1px solid #D9D1C4', borderBottom: '1px solid #D9D1C4',
        pointerEvents: 'none', zIndex: 2,
      }} />
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: ITEM_H * 2 + 8,
        background: 'linear-gradient(to bottom, #FFFEFB 30%, transparent)',
        pointerEvents: 'none', zIndex: 3,
      }} />
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: ITEM_H * 2 + 8,
        background: 'linear-gradient(to top, #FFFEFB 30%, transparent)',
        pointerEvents: 'none', zIndex: 3,
      }} />
      <div ref={ref} onScroll={onScroll} style={{
        height: '100%', overflowY: 'scroll', scrollSnapType: 'y mandatory',
        overscrollBehavior: 'contain', scrollbarWidth: 'none',
      }}>
        {/* spacers allow first/last item to reach center without being snap points */}
        <div style={{ height: ITEM_H * 2, flexShrink: 0 }} />
        {items.map((label, i) => (
          <div key={i} onClick={() => { onChange(i); ref.current?.scrollTo({ top: i * ITEM_H, behavior: 'smooth' }) }}
            style={{
              height: ITEM_H, scrollSnapAlign: 'center', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: i === index ? '1.25rem' : '1.05rem',
              fontWeight: i === index ? 700 : 400,
              color: i === index ? '#1C2B3A' : '#A09484',
              transition: 'font-size 0.12s, color 0.12s',
            }}>
            {label}
          </div>
        ))}
        <div style={{ height: ITEM_H * 2, flexShrink: 0 }} />
      </div>
    </div>
  )
}

function PickerSheet({ value, onChange, onClose }: {
  value: string, onChange: (iso: string) => void, onClose: () => void
}) {
  const { d, m, y } = parse(value)
  const maxD = daysInMonth(y, m)

  const days   = Array.from({ length: maxD }, (_, i) => String(i + 1).padStart(2, '0'))
  const months = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'))
  const years  = Array.from({ length: YEAR_MAX - YEAR_MIN + 1 }, (_, i) => String(YEAR_MIN + i))

  const clamp = (nd: number, nm: number, ny: number) =>
    Math.min(nd, daysInMonth(ny, nm))

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
      <div onClick={onClose} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.45)' }} />
      <div style={{
        position: 'relative', background: '#FFFEFB', borderRadius: '20px 20px 0 0',
        padding: '16px 20px 40px', boxShadow: '0 -4px 32px rgba(0,0,0,0.15)',
      }}>
        <div style={{ width: 36, height: 4, background: '#D9D1C4', borderRadius: 2, margin: '0 auto 16px' }} />
        <div style={{ display: 'flex', gap: 4, direction: 'ltr', alignItems: 'center' }}>
          <PickerColumn items={days} index={Math.min(d - 1, maxD - 1)}
            onChange={i => onChange(toISO(i + 1, m, y))} />
          <div style={{ color: '#D9D1C4', fontSize: '1.4rem', flexShrink: 0 }}>/</div>
          <PickerColumn items={months} index={m - 1}
            onChange={i => onChange(toISO(clamp(d, i + 1, y), i + 1, y))} />
          <div style={{ color: '#D9D1C4', fontSize: '1.4rem', flexShrink: 0 }}>/</div>
          <PickerColumn items={years} index={y - YEAR_MIN}
            onChange={i => onChange(toISO(clamp(d, m, YEAR_MIN + i), m, YEAR_MIN + i))} />
        </div>
        <button type="button" onClick={onClose}
          style={{
            marginTop: 16, width: '100%', padding: 13, background: '#1C2B3A',
            color: '#F5F2EA', border: 'none', borderRadius: 12,
            fontSize: '1rem', fontWeight: 700, cursor: 'pointer',
          }}>
          אישור
        </button>
      </div>
    </div>
  )
}

export default function DateSpinner({ value, onChange, optional }: Props) {
  const [open, setOpen] = useState(false)

  const handleOpen = () => {
    if (!value) onChange(todayISO())
    setOpen(true)
  }

  return (
    <>
      <button type="button" onClick={handleOpen} style={{
        width: '100%', padding: '10px 14px', background: '#FFFEFB',
        border: value || !optional ? '1px solid #D9D1C4' : '1px dashed #D9D1C4',
        borderRadius: 8, cursor: 'pointer', textAlign: 'right',
        color: value ? '#1C2B3A' : '#7A7068', fontSize: '1rem',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <span>{value ? formatDate(value) : optional ? '+ הוסף תאריך' : '—'}</span>
        {optional && value && (
          <span onClick={e => { e.stopPropagation(); onChange('') }}
            style={{ color: '#d32f2f', fontSize: '0.85rem', padding: '2px 6px' }}>✕</span>
        )}
      </button>
      {open && (
        <PickerSheet value={value || todayISO()} onChange={onChange} onClose={() => setOpen(false)} />
      )}
    </>
  )
}
