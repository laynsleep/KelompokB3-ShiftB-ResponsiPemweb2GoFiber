import SiteHeader from '../organisms/SiteHeader';

export default function AppTemplate({
  currentRoute,
  onNavigate,
  user,
  onLogout,
  children,
}) {
  return (
    <div className="app-template">
      <SiteHeader
        currentRoute={currentRoute}
        onNavigate={onNavigate}
        user={user}
        onLogout={onLogout}
      />

      <main className="container app-main">{children}</main>

      <footer className="site-footer">
        <div className="container site-footer-inner">
          <span className="font-mono" style={{ fontSize: 12, color: 'var(--color-outline)' }}>
            SwitchLab · CUSTOM MECHANICAL SWITCHES
          </span>
        </div>
      </footer>
    </div>
  );
}
