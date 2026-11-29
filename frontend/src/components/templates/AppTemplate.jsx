import SiteHeader from '../organisms/SiteHeader';

export default function AppTemplate({
  currentRoute,
  onNavigate,
  user,
  cartCount,
  onLogout,
  children,
}) {
  return (
    <div className="app-template">
      <SiteHeader
        currentRoute={currentRoute}
        onNavigate={onNavigate}
        user={user}
        cartCount={cartCount}
        onLogout={onLogout}
      />

      <main className="container app-main">{children}</main>

      <footer className="site-footer">
        <div className="container site-footer-inner">
          <span className="font-mono" style={{ fontSize: 12, color: 'var(--color-outline)' }}>
            SwitchLab · CUSTOM MECHANICAL SWITCHES
          </span>
          <span className="font-mono" style={{ fontSize: 12, color: 'var(--color-outline)' }}>
            React + Three.js R3F + Atomic Design
          </span>
        </div>
      </footer>
    </div>
  );
}
