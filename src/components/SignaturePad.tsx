import { useRef } from 'react'
import SigCanvas from 'react-signature-canvas'

interface Props {
  onSave: (dataUrl: string) => void
  existing?: string
}

export default function SignaturePad({ onSave, existing }: Props) {
  const ref = useRef<SigCanvas>(null)

  return (
    <div>
      <div style={{ border: '1px solid #ccc', borderRadius: 8, overflow: 'hidden', background: 'white' }}>
        <SigCanvas
          ref={ref}
          penColor="black"
          canvasProps={{ width: 340, height: 120, style: { display: 'block' } }}
        />
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
        <button
          className="btn btn-primary"
          type="button"
          onClick={() => {
            if (ref.current && !ref.current.isEmpty()) {
              onSave(ref.current.toDataURL('image/png'))
            }
          }}
        >
          שמור חתימה
        </button>
        <button className="btn btn-text" type="button" onClick={() => ref.current?.clear()}>
          נקה
        </button>
      </div>
      {existing && (
        <div style={{ marginTop: 12 }}>
          <div className="label">חתימה שמורה:</div>
          <img src={existing} alt="חתימה שמורה" style={{ maxHeight: 60, display: 'block' }} />
        </div>
      )}
    </div>
  )
}
