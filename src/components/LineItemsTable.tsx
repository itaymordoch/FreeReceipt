import type { LineItem } from '../types'

interface Props {
  items: LineItem[]
  onChange: (items: LineItem[]) => void
}

export default function LineItemsTable({ items, onChange }: Props) {
  const update = (i: number, key: keyof LineItem, raw: string) => {
    const value = key === 'description' ? raw : Number(raw)
    onChange(items.map((item, idx) => idx === i ? { ...item, [key]: value } : item))
  }
  const add = () => onChange([...items, { description: '', qty: 1, price: 0 }])
  const remove = (i: number) => onChange(items.filter((_, idx) => idx !== i))

  return (
    <div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th style={{ textAlign: 'right', padding: '4px 0', fontSize: '0.85rem', color: '#555' }}>תיאור</th>
            <th style={{ textAlign: 'right', padding: '4px 0', width: 60, fontSize: '0.85rem', color: '#555' }}>כמות</th>
            <th style={{ textAlign: 'right', padding: '4px 0', width: 80, fontSize: '0.85rem', color: '#555' }}>מחיר</th>
            <th style={{ width: 32 }} />
          </tr>
        </thead>
        <tbody>
          {items.map((item, i) => (
            <tr key={i}>
              <td style={{ paddingLeft: 4 }}>
                <input className="input" value={item.description} onChange={e => update(i, 'description', e.target.value)} placeholder="תיאור" style={{ padding: '6px 8px' }} />
              </td>
              <td style={{ paddingLeft: 4 }}>
                <input className="input" type="number" min={0} value={item.qty} onChange={e => update(i, 'qty', e.target.value)} onFocus={e => e.target.select()} style={{ padding: '6px 8px' }} />
              </td>
              <td style={{ paddingLeft: 4 }}>
                <input className="input" type="number" min={0} step="0.01" value={item.price} onChange={e => update(i, 'price', e.target.value)} onFocus={e => e.target.select()} style={{ padding: '6px 8px' }} />
              </td>
              <td>
                {items.length > 1 && (
                  <button type="button" className="btn btn-text" onClick={() => remove(i)} style={{ padding: '6px', color: '#d32f2f' }}>✕</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <button type="button" className="btn btn-text" onClick={add} style={{ marginTop: 8 }}>+ הוסף שורה</button>
    </div>
  )
}
