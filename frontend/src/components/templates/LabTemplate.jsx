import SiteHeader from '../organisms/SiteHeader';

export default function LabTemplate({
  currentRoute,
  onNavigate,
  user,
  cartCount,
  onLogout,
  leftPanel,
  stage,
  rightPanel,
}) {
  return (
    <div className="lab-template">
      <SiteHeader
        currentRoute={currentRoute}
        onNavigate={onNavigate}
        user={user}
        cartCount={cartCount}
        onLogout={onLogout}
      />

      <main className="lab-main">
        {leftPanel}
        {stage}
        {rightPanel}
      </main>

      <footer className="site-footer">
        <div className="container site-footer-inner">
          <span className="font-mono" style={{ fontSize: 12, color: 'var(--color-outline)' }}>
            SwitchLab · 3D CUSTOM CONFIGURATOR
          </span>
          <span className="font-mono" style={{ fontSize: 12, color: 'var(--color-outline)' }}>
            Jakarta · Custom Mechanical Switches
          </span>
        </div>
      </footer>
    </div>
  );
}
