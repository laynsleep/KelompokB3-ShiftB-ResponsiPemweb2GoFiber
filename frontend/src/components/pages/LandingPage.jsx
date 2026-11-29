import AppTemplate from '../templates/AppTemplate';
import Badge from '../atoms/Badge';
import Button from '../atoms/Button';
import SwitchTypeCard from '../molecules/SwitchTypeCard';
import { FALLBACK_PRODUCTS } from '../../data/switches';

export default function LandingPage({
  currentRoute,
  onNavigate,
  user,
  cartCount,
  onLogout,
  onAddToCart,
}) {
  return (
    <AppTemplate
      currentRoute={currentRoute}
      onNavigate={onNavigate}
      user={user}
      cartCount={cartCount}
      onLogout={onLogout}
    >
      <section className="hero-banner">
        <div className="hero-content">
          <Badge variant="crimson">CUSTOM MECHANICAL SWITCH LAB 3D</Badge>
          <h1 className="hero-title">Rakit Switch Mekanikal Presisi, Uji Langsung dalam 3D</h1>
          <p style={{ margin: 0, color: 'var(--color-on-surface-variant)', maxWidth: '58ch' }}>
            Atur kombinasi Top Housing, Bottom Housing, Stem, Spring (gf), hingga SMD LED. Putar model 3D, buka Exploded View, dan dengarkan simulasi suara tekannya sebelum memesan.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <Button variant="primary" onClick={() => onNavigate('/lab')}>
              Buka Custom Lab 3D
            </Button>
            <Button variant="outline" onClick={() => onNavigate('/catalog')}>
              Lihat Katalog Switch
            </Button>
          </div>
        </div>
        <div className="hero-media">
          <img src="/images/hero_switch_lab.svg" alt="SwitchLab 3D" />
        </div>
      </section>

      <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <div>
            <h2 className="section-title">Switch Siap Pakai Pilihan</h2>
            <p className="section-subtitle">Batch terkurasi dengan kontrol kualitas pegas dan stem presisi.</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => onNavigate('/catalog')}>
            Semua Katalog
          </Button>
        </div>

        <div className="catalog-grid">
          {FALLBACK_PRODUCTS.map((prod) => (
            <SwitchTypeCard
              key={prod.id}
              product={prod}
              onInspect3D={() => onNavigate('/lab')}
              onAddToCart={(p) => onAddToCart({ ...p, quantity: 70 })}
            />
          ))}
        </div>
      </section>
    </AppTemplate>
  );
}
