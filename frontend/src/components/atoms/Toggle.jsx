export default function Toggle({ label, hint, checked, onChange }) {
  return (
    <button
      type="button"
      className={`atom-toggle ${checked ? 'is-on' : ''}`}
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      title={hint}
    >
      <span className="atom-toggle__track">
        <span className="atom-toggle__thumb" />
      </span>
      <span className="atom-toggle__label">{label}</span>
    </button>
  )
}
