import { useEffect, useRef, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getReceiptById, getSettings, deleteReceipt } from '../db'
import ReceiptPreview from '../components/ReceiptPreview'
import { exportAsPdf, exportAsImage, shareOrDownload } from '../utils/export'
import type { Receipt, Settings } from '../types'

export default function ViewReceiptPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const previewRef = useRef<HTMLDivElement>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const [receipt, setReceipt] = useState<Receipt | null>(null)
  const [settings, setSettings] = useState<Settings | null>(null)
  const [sharing, setSharing] = useState(false)
  const [scale, setScale] = useState(1)

  useEffect(() => {
    if (wrapperRef.current) setScale(wrapperRef.current.clientWidth / 600)
  }, [])

  useEffect(() => {
    Promise.all([getReceiptById(Number(id)), getSettings()]).then(([r, s]) => {
      if (r) setReceipt(r)
      if (s) setSettings(s)
    })
  }, [id])

  const handleDelete = async () => {
    if (!receipt || !window.confirm('למחוק קבלה זו?')) return
    await deleteReceipt(receipt.id!)
    navigate('/')
  }

  const share = async (type: 'pdf' | 'image') => {
    if (!previewRef.current || !receipt) return
    setSharing(true)
    try {
      const blob = type === 'pdf'
        ? await exportAsPdf(previewRef.current)
        : await exportAsImage(previewRef.current)
      await shareOrDownload(blob, `קבלה-${receipt.receiptNumber}.${type === 'pdf' ? 'pdf' : 'png'}`)
    } finally {
      setSharing(false)
    }
  }

  if (!receipt || !settings) return <div className="loading">טוען...</div>

  return (
    <div>
      <div className="page-header">
        <button className="btn btn-text" style={{ color: 'white' }} onClick={() => navigate('/')}>← בית</button>
        <h1>קבלה #{receipt.receiptNumber}</h1>
      </div>
      <div style={{ padding: 16 }}>
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          <button className="btn btn-primary" onClick={() => share('pdf')} disabled={sharing} style={{ flex: 1 }}>
            שתף כ-PDF
          </button>
          <button className="btn btn-primary" onClick={() => share('image')} disabled={sharing} style={{ flex: 1 }}>
            שתף כתמונה
          </button>
        </div>
        <button className="btn" onClick={handleDelete}
          style={{ color: '#d32f2f', border: '1px solid #d32f2f', background: 'white', width: '100%', marginBottom: 16 }}>
          מחק קבלה
        </button>
        <div ref={wrapperRef} style={{ width: '100%', overflow: 'hidden' }}>
          <div style={{ zoom: scale, transformOrigin: 'top right' }}>
            <ReceiptPreview ref={previewRef} receipt={receipt} settings={settings} />
          </div>
        </div>
      </div>
    </div>
  )
}
