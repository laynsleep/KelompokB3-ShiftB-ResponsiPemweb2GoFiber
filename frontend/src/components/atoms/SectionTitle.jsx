export default function SectionTitle({ index, children }) {
  return (
    <div className="section-title">
      <span className="section-title__index">{index}</span>
      <h3 className="section-title__name">{children}</h3>
    </div>
  )
}
