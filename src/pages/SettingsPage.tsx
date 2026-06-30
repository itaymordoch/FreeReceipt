import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getSettings, saveSettings } from '../db'
import SignaturePad from '../components/SignaturePad'
import type { Settings } from '../types'

const DEFAULT: Settings = {
  businessName: '',
  businessLogo: '',
  businessPhone: '',
  businessAddress: '',
  businessGovNumber: '',
  signatureDataUrl: '',
  nextReceiptNumber: 1,
}

interface Props { onSave: () => void }

export default function SettingsPage({ onSave }: Props) {
  const [form, setForm] = useState<Settings>(DEFAULT)
  const [hasExisting, setHasExisting] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    getSettings().then(s => { if (s) { setForm(s); setHasExisting(true) } })
  }, [])

  const set = (key: keyof Settings, value: string | number) =>
    setForm(f => ({ ...f, [key]: value }))

  const handleLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => set('businessLogo', reader.result as string)
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.businessName || !form.signatureDataUrl) {
      alert('נדרש שם עסק וחתימה')
      return
    }
    await saveSettings(form)
    onSave()
    navigate('/')
  }

  return (
    <div>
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
        <input type="file" accept="image/*" onChange={handleLogo} style={{ marginBottom: 8 }} />
        {form.businessLogo && (
          <img src={form.businessLogo} alt="לוגו" style={{ maxHeight: 60, display: 'block', marginBottom: 8 }} />
        )}

        <div className="section-title">חתימה *</div>
        <SignaturePad existing={form.signatureDataUrl} onSave={dataUrl => set('signatureDataUrl', dataUrl)} />

        <button className="btn btn-primary" type="submit" style={{ width: '100%', marginTop: 24 }}>
          שמור הגדרות
        </button>
      </form>
    </div>
  )
}
