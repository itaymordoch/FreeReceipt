import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  getReceiptById,
  getSettings,
  updateReceipt,
  deleteReceipt,
} from "../db";
import LineItemsTable from "../components/LineItemsTable";
import DateSpinner from "../components/DateSpinner";
import { shareReceiptAs } from "../utils/export";
import { computeTotal, formatCurrency } from "../utils/receipt";
import type {
  LineItem,
  PaymentMethod,
  Recipient,
  Receipt,
  Settings,
} from "../types";

const PAYMENT_OPTIONS: { value: PaymentMethod; label: string }[] = [
  { value: "cash", label: "מזומן" },
  { value: "cc", label: "כרטיס אשראי" },
  { value: "bit", label: "ביט" },
  { value: "paybox", label: "פייבוקס" },
  { value: "check", label: "המחאה" },
  { value: "wire", label: "העברה בנקאית" },
];

export default function ViewReceiptPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);

  const [recipient, setRecipient] = useState<Recipient>({
    name: "",
    address: "",
    phone: "",
  });
  const [items, setItems] = useState<LineItem[]>([
    { description: "", qty: 1, price: 0 },
  ]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [checkNumber, setCheckNumber] = useState("");
  const [dateOfIssue, setDateOfIssue] = useState("");
  const [dateOfPayment, setDateOfPayment] = useState("");
  const [dateOfService, setDateOfService] = useState("");
  const [saving, setSaving] = useState(false);
  const [sharing, setSharing] = useState(false);

  useEffect(() => {
    Promise.all([getReceiptById(Number(id)), getSettings()]).then(([r, s]) => {
      if (r) {
        setReceipt(r);
        setRecipient(r.recipient);
        setItems(r.items);
        setPaymentMethod(r.paymentMethod);
        setCheckNumber(r.checkNumber ?? "");
        setDateOfIssue(r.dateOfIssue);
        setDateOfPayment(r.dateOfPayment);
        setDateOfService(r.dateOfService);
      }
      if (s) setSettings(s);
    });
  }, [id]);

  const total = computeTotal(items);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!receipt || !recipient.name) {
      alert("נדרש שם לקוח");
      return;
    }
    setSaving(true);
    try {
      const updated: Receipt = {
        ...receipt,
        recipient,
        items,
        totalPrice: total,
        paymentMethod,
        dateOfIssue,
        dateOfPayment,
        dateOfService,
        checkNumber:
          paymentMethod === "check" && checkNumber ? checkNumber : undefined,
      };
      await updateReceipt(receipt.id!, updated);
      setReceipt(updated);
      alert("הקבלה עודכנה");
    } finally {
      setSaving(false);
    }
  };

  const handleShare = async (type: "pdf" | "image") => {
    if (!receipt || !settings) return;
    setSharing(true);
    const current: Receipt = {
      ...receipt,
      recipient,
      items,
      totalPrice: total,
      paymentMethod,
      dateOfIssue,
      dateOfPayment,
      dateOfService,
      checkNumber:
        paymentMethod === "check" && checkNumber ? checkNumber : undefined,
    };
    try {
      await shareReceiptAs(current, settings, type);
    } finally {
      setSharing(false);
    }
  };

  const handleDelete = async () => {
    if (!receipt || !window.confirm("למחוק קבלה זו?")) return;
    await deleteReceipt(receipt.id!);
    navigate("/");
  };

  if (!receipt || !settings) return <div className="loading">טוען...</div>;

  return (
    <div>
      <div className="page-header">
        <button
          className="btn btn-text"
          style={{ color: "white" }}
          onClick={() => navigate("/")}
        >
          ← בית
        </button>
        <h1>קבלה #{receipt.receiptNumber}</h1>
      </div>

      <form className="page" onSubmit={handleSave}>
        <div style={{ display: "flex", gap: 8, marginBottom: 4 }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => handleShare("pdf")}
            disabled={sharing}
            style={{ flex: 1 }}
          >
            שתף כ-PDF
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => handleShare("image")}
            disabled={sharing}
            style={{
              flex: 1,
              background: "#25D366",
              color: "white",
              fontWeight: 700,
            }}
          >
            שתף כתמונה
          </button>
        </div>

        <div className="section-title">פרטי מקבל</div>
        <div className="card">
          <label className="label">שם *</label>
          <input
            className="input"
            value={recipient.name}
            onChange={(e) =>
              setRecipient((r) => ({ ...r, name: e.target.value }))
            }
            required
          />
          <label className="label">טלפון</label>
          <input
            className="input"
            type="tel"
            value={recipient.phone}
            onChange={(e) =>
              setRecipient((r) => ({ ...r, phone: e.target.value }))
            }
          />
          <label className="label">כתובת</label>
          <input
            className="input"
            value={recipient.address}
            onChange={(e) =>
              setRecipient((r) => ({ ...r, address: e.target.value }))
            }
          />
        </div>

        <div className="section-title">פריטים</div>
        <div className="card">
          <LineItemsTable items={items} onChange={setItems} />
          <div
            style={{
              fontWeight: 700,
              fontSize: "1.1rem",
              marginTop: 12,
              textAlign: "left",
            }}
          >
            סה"כ: {formatCurrency(total)}
          </div>
        </div>

        <div className="section-title">תשלום</div>
        <div className="card">
          <label className="label">אמצעי תשלום</label>
          <select
            className="input"
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
          >
            {PAYMENT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          {paymentMethod === "check" && (
            <>
              <label className="label">מספר המחאה (אופציונלי)</label>
              <input
                className="input"
                value={checkNumber}
                onChange={(e) => setCheckNumber(e.target.value)}
                placeholder="מספר המחאה"
              />
            </>
          )}
        </div>

        <div className="section-title">תאריכים</div>
        <div className="card">
          <label className="label">תאריך הנפקה</label>
          <DateSpinner value={dateOfIssue} onChange={setDateOfIssue} />
          <label className="label">תאריך שירות</label>
          <DateSpinner
            value={dateOfService}
            onChange={setDateOfService}
          />
          <label className="label">תאריך תשלום</label>
          <DateSpinner
            value={dateOfPayment}
            onChange={setDateOfPayment}
            optional
          />
        </div>

        <button
          className="btn btn-primary"
          type="submit"
          disabled={saving}
          style={{ width: "100%", marginTop: 8 }}
        >
          {saving ? "שומר..." : "שמור שינויים"}
        </button>
        <button
          type="button"
          className="btn"
          onClick={handleDelete}
          style={{
            color: "#d32f2f",
            border: "1px solid #d32f2f",
            background: "white",
            width: "100%",
            marginTop: 8,
          }}
        >
          מחק קבלה
        </button>
      </form>
    </div>
  );
}
