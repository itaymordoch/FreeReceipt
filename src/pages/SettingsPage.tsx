interface Props { onSave: () => void }

export default function SettingsPage({ onSave }: Props) {
  return (
    <div className="page">
      <h2>הגדרות</h2>
      <button className="btn btn-primary" onClick={onSave}>שמור (stub)</button>
    </div>
  )
}
