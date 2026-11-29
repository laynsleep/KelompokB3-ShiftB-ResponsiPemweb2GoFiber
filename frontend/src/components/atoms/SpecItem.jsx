export default function SpecItem({ label, value }) {
  return (
    <div className="spec-item">
      <span className="spec-label">{label}</span>
      <span className="spec-value tabular-nums">{value}</span>
    </div>
  );
}
