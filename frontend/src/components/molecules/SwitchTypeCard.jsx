export default function SwitchTypeCard({ item, active, onSelect }) {
  return (
    <button
      type="button"
      className={`switch-card ${active ? 'is-active' : ''}`}
      style={{ '--card-color': item.color }}
      onClick={() => onSelect(item.id)}
      aria-pressed={active}
    >
      <span className="switch-card__dot" />
      <span className="switch-card__body">
        <span className="switch-card__name">{item.name}</span>
        <span className="switch-card__meta">
          {item.type} · {item.code}
        </span>
      </span>
      <span className="switch-card__arrow">→</span>
    </button>
  )
}
