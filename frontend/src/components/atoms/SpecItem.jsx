export default function SpecItem({ label, value }) {
  return (
    <div className="spec-item">
      <span className="spec-item__label">{label}</span>
      <span className="spec-item__value">{value}</span>
    </div>
  )
}
