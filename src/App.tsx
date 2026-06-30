import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname])
  return null
}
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
      <ScrollToTop />
      <Routes>
        <Route path="/settings" element={<SettingsPage onSave={() => setHasSettings(true)} />} />
        <Route path="/" element={<HomePage hasSettings={hasSettings} />} />
        <Route path="/new" element={<NewReceiptPage />} />
        <Route path="/receipt/:id" element={<ViewReceiptPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
