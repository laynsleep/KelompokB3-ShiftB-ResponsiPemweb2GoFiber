export default function Badge({ color, children }) {
  return (
    <span className="atom-badge">
      {color && <span className="atom-badge__dot" style={{ '--dot-color': color }} />}
      {children}
    </span>
  )
}
