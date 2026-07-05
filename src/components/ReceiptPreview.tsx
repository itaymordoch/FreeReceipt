import React from 'react'
import type { Receipt, Settings } from '../types'
import { formatCurrency, formatDate } from '../utils/receipt'
import './ReceiptPreview.css'

const PAYMENT_LABELS: Record<string, string> = {
  cash: 'מזומן',
  cc: 'כרטיס אשראי',
  bit: 'ביט',
  paybox: 'פייבוקס',
  check: 'המחאה',
  wire: 'העברה בנקאית',
}

interface Props {
  receipt: Receipt
  settings: Settings
}

const ReceiptPreview = React.forwardRef<HTMLDivElement, Props>(({ receipt, settings }, ref) => (
  <div className="receipt" ref={ref}>
    <div className="receipt-header">
      <div>
        <div className="receipt-business-name">{settings.businessName}</div>
        {settings.businessGovNumber && <div>מספר עוסק: {settings.businessGovNumber}</div>}
        {settings.businessPhone && <div>טלפון: {settings.businessPhone}</div>}
        {settings.businessAddress && <div>כתובת: {settings.businessAddress}</div>}
      </div>
      {settings.businessLogo && (
        <img src={settings.businessLogo} alt="לוגו" className="receipt-logo" />
      )}
    </div>

    <hr className="receipt-divider" />

    <div className="receipt-meta">
      <span>תאריך הנפקה: {formatDate(receipt.dateOfIssue)}</span>
      <span>{receipt.receiptNumber}</span>
    </div>

    <hr className="receipt-divider" />

    <div style={{ marginBottom: 12 }}>
      <div className="receipt-recipient-label">לכבוד:</div>
      <div>{receipt.recipient.name}</div>
      {receipt.recipient.address && <div>{receipt.recipient.address}</div>}
      {receipt.recipient.phone && <div>{receipt.recipient.phone}</div>}
    </div>

    <hr className="receipt-divider" />

    <table className="items-table">
      <thead>
        <tr>
          <th>תיאור שירות/פריט</th>
          <th>כמות</th>
          <th className="col-price">מחיר</th>
        </tr>
      </thead>
      <tbody>
        {receipt.items.map((item, i) => (
          <tr key={i}>
            <td>{item.description}</td>
            <td>{item.qty}</td>
            <td className="col-price">{formatCurrency(item.qty * item.price)}</td>
          </tr>
        ))}
      </tbody>
    </table>

    <hr className="receipt-divider-bold" />
    <div className="receipt-total">סה"כ: {formatCurrency(receipt.totalPrice)}</div>

    <hr className="receipt-divider" />

    <div style={{ marginBottom: 12, fontSize: '0.95em' }}>
      <div>אמצעי תשלום: {PAYMENT_LABELS[receipt.paymentMethod]}</div>
      {receipt.paymentMethod === 'check' && receipt.checkNumber && (
        <div>מספר המחאה: {receipt.checkNumber}</div>
      )}
      {receipt.dateOfService && <div>תאריך שירות: {formatDate(receipt.dateOfService)}</div>}
      {receipt.dateOfPayment && <div>תאריך תשלום: {formatDate(receipt.dateOfPayment)}</div>}
    </div>

    <div className="receipt-signature">
      <div>
        <img src={settings.signatureDataUrl} alt="חתימה" />
        <div className="receipt-signature-label">חתימה</div>
      </div>
    </div>
  </div>
))

ReceiptPreview.displayName = 'ReceiptPreview'
export default ReceiptPreview
