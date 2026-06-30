import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'
import { createRoot } from 'react-dom/client'
import React from 'react'
import ReceiptPreview from '../components/ReceiptPreview'
import type { Receipt, Settings } from '../types'

async function capture(el: HTMLElement): Promise<HTMLCanvasElement> {
  return html2canvas(el, { scale: 2, useCORS: true, backgroundColor: '#ffffff' })
}

export async function exportAsPdf(element: HTMLElement): Promise<Blob> {
  const canvas = await capture(element)
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const w = pdf.internal.pageSize.getWidth()
  pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, w, (canvas.height * w) / canvas.width)
  return pdf.output('blob')
}

export async function exportAsImage(element: HTMLElement): Promise<Blob> {
  const canvas = await capture(element)
  return new Promise(resolve => canvas.toBlob(b => resolve(b!), 'image/png'))
}

export async function shareOrDownload(blob: Blob, filename: string, text?: string): Promise<void> {
  const file = new File([blob], filename, { type: blob.type })
  const canShare = 'canShare' in navigator && (navigator as Navigator & { canShare: (data?: ShareData) => boolean }).canShare({ files: [file] })
  if (canShare) {
    await navigator.share({ files: [file], title: 'קבלה', ...(text ? { text } : {}) })
  } else {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = filename; a.click()
    URL.revokeObjectURL(url)
  }
}

async function renderToCanvas(receipt: Receipt, settings: Settings): Promise<HTMLCanvasElement> {
  const container = document.createElement('div')
  container.style.cssText = 'position:fixed;left:-9999px;top:0;width:600px'
  document.body.appendChild(container)
  const root = createRoot(container)
  root.render(React.createElement(ReceiptPreview, { receipt, settings }))
  // wait 200ms for React render; sufficient for single-user sequential exports
  await new Promise(r => setTimeout(r, 200))
  const canvas = await capture(container.firstElementChild as HTMLElement)
  root.unmount()
  document.body.removeChild(container)
  return canvas
}

export async function shareReceiptAs(
  receipt: Receipt, settings: Settings, type: 'pdf' | 'image'
): Promise<void> {
  const canvas = await renderToCanvas(receipt, settings)
  let blob: Blob
  if (type === 'pdf') {
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
    const w = pdf.internal.pageSize.getWidth()
    pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, w, (canvas.height * w) / canvas.width)
    blob = pdf.output('blob')
  } else {
    blob = await new Promise(resolve => canvas.toBlob(b => resolve(b!), 'image/png'))
  }
  const filename = `קבלה-${receipt.receiptNumber}.${type === 'pdf' ? 'pdf' : 'png'}`
  const text = type === 'image' ? `קבלה מספר ${receipt.receiptNumber}` : undefined
  await shareOrDownload(blob, filename, text)
}

export async function exportBatchAsPdf(receipts: Receipt[], settings: Settings): Promise<void> {
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const w = pdf.internal.pageSize.getWidth()
  for (let i = 0; i < receipts.length; i++) {
    if (i > 0) pdf.addPage()
    const canvas = await renderToCanvas(receipts[i], settings)
    pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, w, (canvas.height * w) / canvas.width)
  }
  pdf.save('קבלות.pdf')
}
