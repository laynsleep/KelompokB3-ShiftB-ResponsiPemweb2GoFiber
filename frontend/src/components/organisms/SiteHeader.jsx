import Badge from '../atoms/Badge.jsx'

export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="brand">
        <span className="brand__mark" aria-hidden="true" />
        <span>
          <span className="brand__name">SWITCHLAB</span>
          <span className="brand__sub">Custom switch explorer</span>
        </span>
      </div>

      <nav className="site-nav" aria-label="Navigasi utama">
        <a className="site-nav__link site-nav__link--active" href="#prototype">
          Prototype
        </a>
        <a className="site-nav__link" href="#spesifikasi">
          Spesifikasi
        </a>
        <a className="site-nav__link" href="#komponen">
          Komponen
        </a>
      </nav>

      <div className="header-status">
        <span className="status-dot" />
        <Badge>v0.1 · interactive</Badge>
      </div>
    </header>
  )
}
