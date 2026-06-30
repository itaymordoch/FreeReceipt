import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { getSettings } from './db'
import HomePage from './pages/HomePage'
import NewReceiptPage from './pages/NewReceiptPage'
import ViewReceiptPage from './pages/ViewReceiptPage'
import SettingsPage from './pages/SettingsPage'

export default function App() {
  const [ready, setReady] = useState(false)
  const [hasSettings, setHasSettings] = useState(false)

  useEffect(() => {
    getSettings().then(s => {
      setHasSettings(!!(s?.businessName && s?.signatureDataUrl))
      setReady(true)
    })
  }, [])

  if (!ready) return <div className="loading">טוען...</div>

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/settings" element={<SettingsPage onSave={() => setHasSettings(true)} />} />
        {hasSettings ? (
          <>
            <Route path="/" element={<HomePage />} />
            <Route path="/new" element={<NewReceiptPage />} />
            <Route path="/receipt/:id" element={<ViewReceiptPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </>
        ) : (
          <Route path="*" element={<Navigate to="/settings" replace />} />
        )}
      </Routes>
    </BrowserRouter>
  )
}
