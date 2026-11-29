export default function Toggle({ active, onClick, children, ...props }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`toggle-btn ${active ? 'is-active' : ''}`}
      {...props}
    >
      {children}
    </button>
  );
}
