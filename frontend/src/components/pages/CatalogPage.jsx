import { useEffect, useState } from 'react';
import AppTemplate from '../templates/AppTemplate';
import Badge from '../atoms/Badge';
import Button from '../atoms/Button';
import Toggle from '../atoms/Toggle';
import SwitchTypeCard from '../molecules/SwitchTypeCard';
import { api } from '../../lib/api';
import { FALLBACK_CATEGORIES, FALLBACK_PRODUCTS } from '../../data/switches';

export default function CatalogPage({
  currentRoute,
  onNavigate,
  user,
  cartCount,
  onLogout,
  onAddToCart,
}) {
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [products, setProducts] = useState(FALLBACK_PRODUCTS);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const [catRes, prodRes] = await Promise.all([
          api.categories.list(),
          api.products.list({
            category: selectedCategory !== 'all' ? selectedCategory : undefined,
            search: search.trim() || undefined,
          }),
        ]);
        if (!active) return;
        if (Array.isArray(catRes?.data)) setCategories(catRes.data);
        if (Array.isArray(prodRes?.data)) setProducts(prodRes.data);
      } catch {
        if (!active) return;
        // Fallback to local sample data when BE is offline
        const filtered = FALLBACK_PRODUCTS.filter((p) => {
          const matchCat = selectedCategory === 'all' || String(p.category_id) === String(selectedCategory);
          const q = search.trim().toLowerCase();
          const matchSearch = !q || p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q);
          return matchCat && matchSearch;
        });
        setProducts(filtered);
        setError('Backend tidak terhubung — menampilkan data katalog demo.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [selectedCategory, search]);

  return (
    <AppTemplate
      currentRoute={currentRoute}
      onNavigate={onNavigate}
      user={user}
      cartCount={cartCount}
      onLogout={onLogout}
    >
      {/* Top Banner: Custom Switch Offer -> 3D Configurator */}
      <section className="hero-banner">
        <div className="hero-content">
          <Badge variant="crimson">PENAWARAN CUSTOM SWITCH 3D</Badge>
          <h1 className="hero-title">Rakit Switch Kustommu Sendiri di Lab 3D</h1>
          <p style={{ margin: 0, color: 'var(--color-on-surface-variant)' }}>
            Atur Top/Bottom Housing, Stem, Spring (gf), hingga LED. Putar model 3D, aktifkan Exploded View, dan uji suara tekannya.
          </p>
          <Button variant="primary" onClick={() => onNavigate('/lab')}>
            Buka Custom Lab 3D
          </Button>
        </div>
        <div className="hero-media">
          <img src="/images/hero_switch_lab.svg" alt="Custom Switch Lab 3D" />
        </div>
      </section>

      {/* Category Filter & Search */}
      <section
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          paddingBottom: 16,
          borderBottom: '1px solid var(--color-outline-variant)',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <Toggle active={selectedCategory === 'all'} onClick={() => setSelectedCategory('all')}>
            Semua
          </Toggle>
          {categories.map((cat) => (
            <Toggle
              key={cat.id}
              active={String(selectedCategory) === String(cat.id)}
              onClick={() => setSelectedCategory(String(cat.id))}
            >
              {cat.name}
            </Toggle>
          ))}
        </div>

        <input
          type="search"
          className="input"
          style={{ maxWidth: 280 }}
          placeholder="Cari nama atau kode switch..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </section>

      {error && <div className="alert">{error}</div>}

      {loading ? (
        <div className="card-box card-box-pad">Memuat katalog switch...</div>
      ) : products.length === 0 ? (
        <div className="card-box card-box-pad">Tidak ada switch yang cocok dengan filter saat ini.</div>
      ) : (
        <div className="catalog-grid">
          {products.map((prod) => (
            <SwitchTypeCard
              key={prod.id}
              product={prod}
              onInspect3D={() => onNavigate('/lab')}
              onAddToCart={(p) => onAddToCart({ ...p, quantity: 70 })}
            />
          ))}
        </div>
      )}
    </AppTemplate>
  );
}
