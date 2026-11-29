import Badge from '../atoms/Badge';
import Button from '../atoms/Button';

export default function SiteHeader({
  currentRoute,
  onNavigate,
  user,
  onLogout,
}) {
  const isAdmin = user?.role === 'admin';
  const isCustomer = user?.role === 'customer';

  const navItems = isAdmin
    ? [
        { path: '/admin/products', label: 'Produk Switch' },
        { path: '/admin/categories', label: 'Kategori' },
        { path: '/admin/orders', label: 'Pesanan' },
        { path: '/lab', label: '3D Lab' },
        { path: '/account', label: 'Akun Saya' },
      ]
    : [
        { path: '/', label: 'Beranda' },
        { path: '/catalog', label: 'Katalog Switch' },
        { path: '/lab', label: 'Custom Lab 3D' },
        ...(isCustomer ? [{ path: '/account', label: 'Akun Saya' }] : []),
      ];

  return (
    <header className="site-header">
      <div className="container site-header-inner">
        <a
          href={isAdmin ? '/admin/products' : '/'}
          className="brand-link"
          onClick={(e) => {
            e.preventDefault();
            onNavigate(isAdmin ? '/admin/products' : '/');
          }}
        >
          <span className="brand-mark" aria-hidden="true" />
          <span className="brand-name">SwitchLab</span>
          <Badge>{isAdmin ? 'ADMIN LAB' : 'SWITCH LAB'}</Badge>
        </a>

        <nav className="nav-links" aria-label="Navigasi utama">
          {navItems.map((item) => (
            <a
              key={item.path}
              href={item.path}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.path);
              }}
              className={`nav-link ${currentRoute === item.path ? 'is-active' : ''}`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          {user ? (
            <>
              <Badge variant={isAdmin ? 'black' : 'crimson'}>
                {user.role}: {user.name}
              </Badge>
              <Button variant="ghost" size="sm" onClick={onLogout}>
                Keluar
              </Button>
            </>
          ) : (
            <Button variant="primary" size="sm" onClick={() => onNavigate('/login')}>
              Masuk
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
