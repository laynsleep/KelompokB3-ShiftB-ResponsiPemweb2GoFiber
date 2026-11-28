export default function Button({
  variant = 'ghost',
  size = 'md',
  active = false,
  className = '',
  children,
  ...props
}) {
  return (
    <button
      type="button"
      className={`atom-button atom-button--${variant} atom-button--${size} ${
        active ? 'is-active' : ''
      } ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  )
}
