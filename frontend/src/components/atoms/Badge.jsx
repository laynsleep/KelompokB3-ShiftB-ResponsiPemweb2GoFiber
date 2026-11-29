export default function Badge({ children, variant = 'default', className = '' }) {
  const variantClass =
    variant === 'crimson'
      ? 'badge--crimson'
      : variant === 'black'
      ? 'badge--black'
      : '';
  return <span className={`badge ${variantClass} ${className}`.trim()}>{children}</span>;
}
