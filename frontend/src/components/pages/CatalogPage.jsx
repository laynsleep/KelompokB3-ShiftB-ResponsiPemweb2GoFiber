import { useEffect, useState } from 'react';
import AppTemplate from '../templates/AppTemplate';
import Badge from '../atoms/Badge';
import Button from '../atoms/Button';
import Toggle from '../atoms/Toggle';
import SwitchTypeCard from '../molecules/SwitchTypeCard';
import { api } from '../../lib/api';
import ProductOrderPanel from '../molecules/ProductOrderPanel';
import Pagination from '../molecules/Pagination';
import { useProductOrder } from '../../hooks/useProductOrder';

const PAGE_SIZE = 9;

export default function CatalogPage({
  currentRoute,
  onNavigate,
  user,
  onLogout,
}) {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 0 });
  const { orderProduct, openOrder, closeOrder } = useProductOrder(user, onNavigate);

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
            page,
            per_page: PAGE_SIZE,
          }),
        ]);
        if (!active) return;
        if (Array.isArray(catRes?.data)) setCategories(catRes.data);
        if (Array.isArray(prodRes?.data)) setProducts(prodRes.data);
        setPagination({
          total: Number(prodRes?.meta?.total || 0),
          totalPages: Number(prodRes?.meta?.total_pages || 0),
        });
      } catch {
        if (!active) return;
        setCategories([]);
        setProducts([]);
        setPagination({ total: 0, totalPages: 0 });
        setError('Gagal memuat katalog.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [selectedCategory, search, page]);

  return (
    <AppTemplate
      currentRoute={currentRoute}
      onNavigate={onNavigate}
      user={user}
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
          <Toggle active={selectedCategory === 'all'} onClick={() => { setSelectedCategory('all'); setPage(1); }}>
            Semua
          </Toggle>
          {categories.map((cat) => (
            <Toggle
              key={cat.id}
              active={String(selectedCategory) === String(cat.id)}
              onClick={() => { setSelectedCategory(String(cat.id)); setPage(1); }}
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
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
      </section>

      {orderProduct && (
        <ProductOrderPanel
          product={orderProduct}
          user={user}
          onNavigate={onNavigate}
          onClose={closeOrder}
        />
      )}

      {error && <div className="alert alert--error">{error}</div>}

      {loading ? (
        <div className="card-box card-box-pad">Memuat katalog switch...</div>
      ) : products.length === 0 ? (
        <div className="card-box card-box-pad">Belum ada produk tersedia.</div>
      ) : (
        <div className="catalog-grid">
          {products.map((prod) => (
            <SwitchTypeCard
              key={prod.id}
              product={prod}
              onInspect3D={() => onNavigate('/lab')}
              onOrder={openOrder}
            />
          ))}
        </div>
      )}

      <Pagination
        page={page}
        totalPages={pagination.totalPages}
        total={pagination.total}
        onChange={setPage}
      />
    </AppTemplate>
  );
}
