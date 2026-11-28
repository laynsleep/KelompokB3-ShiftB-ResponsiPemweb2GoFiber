export default function PartRow({ part, index, active, onSelect }) {
  return (
    <button
      type="button"
      className={`part-row ${active ? 'is-active' : ''}`}
      onClick={() => onSelect(active ? null : part.id)}
      aria-pressed={active}
    >
      <span className="part-row__index">{String(index + 1).padStart(2, '0')}</span>
      <span className="part-row__body">
        <span className="part-row__name">{part.name}</span>
        <span className="part-row__code">{part.code}</span>
      </span>
      <span className="part-row__indicator" />
    </button>
  )
}
