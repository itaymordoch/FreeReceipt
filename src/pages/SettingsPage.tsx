import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getSettings, saveSettings } from '../db'
import SignaturePad from '../components/SignaturePad'
import type { Settings } from '../types'

const EMPTY_COMMON = Array.from({ length: 4 }, () => ({ name: '', price: undefined as number | undefined }))

const DEFAULT: Settings = {
  businessName: '',
  businessLogo: '',
  businessPhone: '',
  businessAddress: '',
  businessGovNumber: '',
  signatureDataUrl: '',
  nextReceiptNumber: 1,
  commonItems: [],
}

const CROP_SIZE = 240

function LogoCropper({ src, onConfirm, onCancel }: {
  src: string
  onConfirm: (dataUrl: string) => void
  onCancel: () => void
}) {
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const dragRef = useRef<{ sx: number; sy: number; px: number; py: number } | null>(null)
  const imgRef = useRef<HTMLImageElement | null>(null)

  const getFitScale = () => {
    const img = imgRef.current
    if (!img) return 1
    return CROP_SIZE / Math.max(img.naturalWidth, img.naturalHeight)
  }

  const handlePointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    dragRef.current = { sx: e.clientX, sy: e.clientY, px: pan.x, py: pan.y }
  }
  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current) return
    setPan({
      x: dragRef.current.px + (e.clientX - dragRef.current.sx),
      y: dragRef.current.py + (e.clientY - dragRef.current.sy),
    })
  }
  const handlePointerUp = () => { dragRef.current = null }

  const confirm = () => {
    const img = imgRef.current
    if (!img) return
    const fitScale = getFitScale()
    const renderScale = fitScale * zoom
    const imgLeft = CROP_SIZE / 2 - (img.naturalWidth * renderScale) / 2 + pan.x
    const imgTop = CROP_SIZE / 2 - (img.naturalHeight * renderScale) / 2 + pan.y
    const canvas = document.createElement('canvas')
    canvas.width = CROP_SIZE
    canvas.height = CROP_SIZE
    const ctx = canvas.getContext('2d')!
    ctx.drawImage(
      img,
      -imgLeft / renderScale,
      -imgTop / renderScale,
      CROP_SIZE / renderScale,
      CROP_SIZE / renderScale,
      0, 0, CROP_SIZE, CROP_SIZE
    )
    onConfirm(canvas.toDataURL('image/png'))
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', zIndex: 100, gap: 16, padding: 24,
    }}>
      <div style={{ color: 'white', fontWeight: 600, fontSize: '1rem' }}>גרור לכוון · זום להגדלה</div>

      {/* crop viewport */}
      <div
        style={{
          width: CROP_SIZE, height: CROP_SIZE, overflow: 'hidden',
          borderRadius: 12, border: '2px solid #B8872A',
          position: 'relative', cursor: 'grab', touchAction: 'none',
          background: '#000',
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <img
          ref={imgRef}
          src={src}
          alt=""
          draggable={false}
          style={{
            position: 'absolute',
            left: 0, top: 0,
            maxWidth: 'none',
            transformOrigin: 'top left',
            transform: (() => {
              const img = imgRef.current
              if (!img) return `translate(${CROP_SIZE / 2}px, ${CROP_SIZE / 2}px)`
              const fitScale = getFitScale()
              const renderScale = fitScale * zoom
              const imgLeft = CROP_SIZE / 2 - (img.naturalWidth * renderScale) / 2 + pan.x
              const imgTop = CROP_SIZE / 2 - (img.naturalHeight * renderScale) / 2 + pan.y
              return `translate(${imgLeft}px, ${imgTop}px) scale(${renderScale})`
            })(),
          }}
          onLoad={() => {
            // force re-render once image dimensions are known
            setZoom(z => z)
          }}
        />
      </div>

      {/* zoom slider */}
      <div style={{ width: CROP_SIZE, display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ color: 'white', fontSize: '0.85rem' }}>−</span>
        <input
          type="range" min={0.5} max={4} step={0.05}
          value={zoom}
          onChange={e => setZoom(Number(e.target.value))}
          style={{ flex: 1 }}
        />
        <span style={{ color: 'white', fontSize: '0.85rem' }}>+</span>
      </div>

      <div style={{ display: 'flex', gap: 12, width: CROP_SIZE }}>
        <button className="btn" onClick={onCancel}
          style={{ flex: 1, background: 'rgba(255,255,255,0.15)', color: 'white', border: 'none' }}>
          ביטול
        </button>
        <button className="btn btn-primary" onClick={confirm} style={{ flex: 1 }}>
          אישור
        </button>
      </div>
    </div>
  )
}

interface Props { onSave: () => void }

export default function SettingsPage({ onSave }: Props) {
  const [form, setForm] = useState<Settings>(DEFAULT)
  const [hasExisting, setHasExisting] = useState(false)
  const [cropSrc, setCropSrc] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    getSettings().then(s => {
      if (s) {
        const merged = [...(s.commonItems ?? []), ...EMPTY_COMMON].slice(0, 4)
        setForm({ ...s, commonItems: merged })
        setHasExisting(true)
      }
    })
  }, [])

  const set = (key: keyof Settings, value: string | number) =>
    setForm(f => ({ ...f, [key]: value }))

  const setCommonItem = (i: number, field: 'name' | 'price', value: string) =>
    setForm(f => {
      const items = [...(f.commonItems ?? EMPTY_COMMON)]
      items[i] = { ...items[i], [field]: field === 'price' ? (value === '' ? undefined : Number(value)) : value }
      return { ...f, commonItems: items }
    })

  const handleLogoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setCropSrc(reader.result as string)
    reader.readAsDataURL(file)
    // reset so same file can be re-selected
    e.target.value = ''
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.businessName || !form.signatureDataUrl) {
      alert('נדרש שם עסק וחתימה')
      return
    }
    await saveSettings({ ...form, commonItems: (form.commonItems ?? []).filter(c => c.name.trim()) })
    onSave()
    navigate('/')
  }

  return (
    <div>
      {cropSrc && (
        <LogoCropper
          src={cropSrc}
          onConfirm={dataUrl => { set('businessLogo', dataUrl); setCropSrc(null) }}
          onCancel={() => setCropSrc(null)}
        />
      )}

      <div className="page-header">
        {hasExisting && (
          <button className="btn btn-text" style={{ color: 'white' }} onClick={() => navigate('/')}>← ביטול</button>
        )}
        <h1>הגדרות עסק</h1>
      </div>
      <form className="page" onSubmit={handleSubmit}>
        <label className="label">שם העסק *</label>
        <input className="input" value={form.businessName} onChange={e => set('businessName', e.target.value)} required />

        <label className="label">מספר עוסק</label>
        <input className="input" value={form.businessGovNumber} onChange={e => set('businessGovNumber', e.target.value)} />

        <label className="label">טלפון</label>
        <input className="input" type="tel" value={form.businessPhone} onChange={e => set('businessPhone', e.target.value)} />

        <label className="label">כתובת</label>
        <input className="input" value={form.businessAddress} onChange={e => set('businessAddress', e.target.value)} />

        <label className="label">לוגו (אופציונלי)</label>
        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleLogoFile} style={{ display: 'none' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          {form.businessLogo ? (
            <div style={{
              width: 80, height: 80, borderRadius: 8,
              border: '1px solid #D9D1C4', overflow: 'hidden',
              background: '#FFFEFB', flexShrink: 0,
            }}>
              <img src={form.businessLogo} alt="לוגו" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
            </div>
          ) : (
            <div style={{
              width: 80, height: 80, borderRadius: 8,
              border: '1px dashed #D9D1C4', background: '#F5F2EA',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#999', fontSize: '0.75rem', flexShrink: 0,
            }}>לוגו</div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button type="button" className="btn btn-primary"
              onClick={() => fileInputRef.current?.click()}
              style={{ fontSize: '0.9rem', padding: '8px 16px' }}>
              {form.businessLogo ? 'החלף לוגו' : 'בחר תמונה'}
            </button>
            {form.businessLogo && (
              <button type="button" className="btn"
                onClick={() => set('businessLogo', '')}
                style={{ fontSize: '0.85rem', padding: '6px 12px', color: '#d32f2f', border: '1px solid #d32f2f', background: 'white' }}>
                הסר
              </button>
            )}
          </div>
        </div>

        <div className="section-title">פריטים נפוצים (עד 4)</div>
        {(form.commonItems ?? EMPTY_COMMON).map((item, i) => (
          <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <input
              className="input"
              placeholder={`פריט ${i + 1}`}
              value={item.name}
              onChange={e => setCommonItem(i, 'name', e.target.value)}
              style={{ flex: 2, margin: 0 }}
            />
            <input
              className="input"
              type="number"
              min={0}
              placeholder="מחיר"
              value={item.price ?? ''}
              onChange={e => setCommonItem(i, 'price', e.target.value)}
              style={{ flex: 1, margin: 0 }}
            />
          </div>
        ))}

        <div className="section-title">חתימה *</div>
        <SignaturePad existing={form.signatureDataUrl} onSave={dataUrl => set('signatureDataUrl', dataUrl)} />

        <button className="btn btn-primary" type="submit" style={{ width: '100%', marginTop: 24 }}>
          שמור הגדרות
        </button>
      </form>
    </div>
  )
}
