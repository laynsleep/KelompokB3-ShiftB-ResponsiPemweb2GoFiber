export default function PartRow({ name, meta, color, selected, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`part-row ${selected ? 'is-selected' : ''}`}
      aria-pressed={selected}
    >
      <span className="part-row-head">
        {color && <span className="part-swatch" style={{ backgroundColor: color }} />}
        <span>{name}</span>
      </span>
      {meta && <span className="part-meta tabular-nums">{meta}</span>}
    </button>
  );
}
