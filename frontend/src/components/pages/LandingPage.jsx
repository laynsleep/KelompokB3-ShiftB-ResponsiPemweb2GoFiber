import { useEffect, useState } from 'react';
import AppTemplate from '../templates/AppTemplate';
import Badge from '../atoms/Badge';
import Button from '../atoms/Button';
import SwitchTypeCard from '../molecules/SwitchTypeCard';
import ProductOrderPanel from '../molecules/ProductOrderPanel';
import { api } from '../../lib/api';
import { useProductOrder } from '../../hooks/useProductOrder';

const FEATURED_PRODUCT_LIMIT = 3;

export default function LandingPage({
  currentRoute,
  onNavigate,
  user,
  onLogout,
}) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { orderProduct, openOrder, closeOrder } = useProductOrder(user, onNavigate);

  useEffect(() => {
    let active = true;
    api.products
      .list({ per_page: FEATURED_PRODUCT_LIMIT })
      .then((res) => {
        if (active) {
          setProducts(Array.isArray(res?.data) ? res.data.slice(0, FEATURED_PRODUCT_LIMIT) : []);
        }
      })
      .catch(() => {
        if (active) setProducts([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <AppTemplate
      currentRoute={currentRoute}
      onNavigate={onNavigate}
      user={user}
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

      {orderProduct && (
        <ProductOrderPanel
          product={orderProduct}
          user={user}
          onNavigate={onNavigate}
          onClose={closeOrder}
        />
      )}

      <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <div>
            <h2 className="section-title">Switch Siap Pakai Pilihan</h2>
            <p className="section-subtitle">
              Batch terkurasi dengan kontrol kualitas pegas dan stem presisi. Menampilkan {FEATURED_PRODUCT_LIMIT} produk pilihan.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => onNavigate('/catalog')}>
            Semua Katalog
          </Button>
        </div>

        {loading ? (
          <div className="card-box card-box-pad">Memuat produk...</div>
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
      </section>
    </AppTemplate>
  );
}
