interface Props {
  value: string        // ISO YYYY-MM-DD or ''
  onChange: (iso: string) => void
  optional?: boolean
}

function daysInMonth(y: number, m: number) {
  return new Date(y, m, 0).getDate()
}

function parse(iso: string) {
  if (!iso) {
    const t = new Date()
    return { d: t.getDate(), m: t.getMonth() + 1, y: t.getFullYear() }
  }
  const [y, m, d] = iso.split('-').map(Number)
  return { d, m, y }
}

function toISO(d: number, m: number, y: number) {
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
}

function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

const col: React.CSSProperties = {
  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
}
const arrow: React.CSSProperties = {
  background: 'none', border: 'none', cursor: 'pointer',
  width: 48, height: 44, fontSize: '1rem', color: '#1C2B3A',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  borderRadius: 8,
}
const val: React.CSSProperties = {
  fontSize: '1.5rem', fontWeight: 700, color: '#1C2B3A',
  width: 56, textAlign: 'center', lineHeight: 1,
}
const lbl: React.CSSProperties = {
  fontSize: '0.7rem', color: '#7A7068', letterSpacing: '0.04em',
}
const sep: React.CSSProperties = {
  color: '#D9D1C4', fontSize: '1.4rem', fontWeight: 300,
  alignSelf: 'center', paddingBottom: 18,
}

function Spinner({ display, label, onUp, onDown }: {
  display: string, label: string, onUp: () => void, onDown: () => void
}) {
  return (
    <div style={col}>
      <button type="button" style={arrow} onClick={onUp}>▲</button>
      <div style={val}>{display}</div>
      <div style={lbl}>{label}</div>
      <button type="button" style={arrow} onClick={onDown}>▼</button>
    </div>
  )
}

export default function DateSpinner({ value, onChange, optional }: Props) {
  if (optional && !value) {
    return (
      <button type="button" onClick={() => onChange(todayISO())}
        style={{ background: 'none', border: '1px dashed #D9D1C4', borderRadius: 8, padding: '10px 16px', cursor: 'pointer', color: '#7A7068', width: '100%', textAlign: 'right' }}>
        + הוסף תאריך
      </button>
    )
  }

  const { d, m, y } = parse(value)
  const maxD = daysInMonth(y, m)

  const setD = (nd: number) => onChange(toISO(nd < 1 ? maxD : nd > maxD ? 1 : nd, m, y))
  const setM = (nm: number) => {
    const nm2 = nm < 1 ? 12 : nm > 12 ? 1 : nm
    onChange(toISO(Math.min(d, daysInMonth(y, nm2)), nm2, y))
  }
  const setY = (ny: number) => onChange(toISO(d, m, ny))

  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'center', gap: 0, direction: 'ltr', padding: '4px 0' }}>
      <Spinner display={String(d).padStart(2, '0')} label="יום"   onUp={() => setD(d + 1)} onDown={() => setD(d - 1)} />
      <div style={sep}>/</div>
      <Spinner display={String(m).padStart(2, '0')} label="חודש"  onUp={() => setM(m + 1)} onDown={() => setM(m - 1)} />
      <div style={sep}>/</div>
      <Spinner display={String(y)}                  label="שנה"   onUp={() => setY(y + 1)} onDown={() => setY(y - 1)} />
      {optional && (
        <button type="button" onClick={() => onChange('')}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#d32f2f', fontSize: '0.85rem', alignSelf: 'center', padding: '0 8px', marginBottom: 18 }}>
          ✕
        </button>
      )}
    </div>
  )
}
