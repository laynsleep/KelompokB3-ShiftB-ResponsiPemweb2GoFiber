import { useEffect, useState } from 'react';
import AppTemplate from '../templates/AppTemplate';
import Badge from '../atoms/Badge';
import Button from '../atoms/Button';
import { api } from '../../lib/api';
import { FALLBACK_PRODUCTS, formatRp } from '../../data/switches';

export default function UserPage({
  currentRoute,
  onNavigate,
  user,
  cartCount,
  onLogout,
}) {
  const [profile, setProfile] = useState(user);
  const [products, setProducts] = useState(FALLBACK_PRODUCTS);
  const [orders, setOrders] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState(FALLBACK_PRODUCTS[0].id);
  const [quantity, setQuantity] = useState(70);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const meRes = await api.auth.me();
        if (active && meRes?.data) setProfile(meRes.data);
      } catch {
        // Keep local session profile if BE offline
      }
      try {
        const prodRes = await api.products.list();
        if (active && Array.isArray(prodRes?.data) && prodRes.data.length > 0) {
          setProducts(prodRes.data);
          setSelectedProductId(prodRes.data[0].id);
        }
      } catch {
        // Fallback products already set
      }
      const ordRes = await api.orders.list();
      if (active) setOrders(ordRes?.data || []);
      if (active) setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const selectedProduct = products.find((p) => Number(p.id) === Number(selectedProductId)) || products[0];
  const estimatedTotal = (selectedProduct?.price || 0) * quantity;

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    await api.orders.create(
      { items: [{ product_id: selectedProduct.id, quantity }] },
      products
    );
    const ordRes = await api.orders.list();
    setOrders(ordRes?.data || []);
  };

  return (
    <AppTemplate
      currentRoute={currentRoute}
      onNavigate={onNavigate}
      user={profile}
      cartCount={cartCount}
      onLogout={onLogout}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <Badge variant="crimson">PORTAL CUSTOMER · ROLE: {profile?.role || 'customer'}</Badge>
          <h1 className="section-title" style={{ fontSize: 32, marginTop: 8 }}>Profil &amp; Riwayat Order Saya</h1>
        </div>
        <Button variant="primary" onClick={() => onNavigate('/lab')}>
          Buka Custom Lab 3D
        </Button>
      </div>

      <div className="crud-grid" style={{ gridTemplateColumns: '1fr 1.4fr' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <section className="panel-column">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 className="section-title">{profile?.name || 'Raka Pratama'}</h2>
                <p className="font-mono" style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--color-outline)' }}>
                  {profile?.email || 'raka.pratama@email.id'}
                </p>
              </div>
              <Badge variant="crimson">{profile?.role || 'customer'}</Badge>
            </div>
            <div className="spec-item">
              <span className="spec-label">User ID</span>
              <span className="spec-value">#{profile?.id || 3}</span>
            </div>
            <div className="spec-item">
              <span className="spec-label">Akses</span>
              <span className="spec-value">Katalog &amp; 3D Lab</span>
            </div>
            <Button variant="outline" fullWidth onClick={onLogout}>
              Keluar (Logout)
            </Button>
          </section>

          <section className="panel-column">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 className="section-title">Buat Order Baru</h2>
              <Badge variant="crimson">MODE DEMO</Badge>
            </div>
            <div className="alert">
              Endpoint <span className="font-mono">/api/orders</span> masih menunggu kontrak final Agen 44. Pilihan produk mengambil data <span className="font-mono">GET /api/products</span>.
            </div>
            <form onSubmit={handleCreateOrder} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="field">
                <label htmlFor="cust-product">Pilih Switch</label>
                <select
                  id="cust-product"
                  className="select"
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(Number(e.target.value))}
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {formatRp(p.price)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="cust-qty">Jumlah (pcs)</label>
                <input
                  id="cust-qty"
                  type="number"
                  min={1}
                  max={500}
                  className="input"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                />
              </div>
              <div className="spec-item">
                <span className="spec-label">Estimasi Total</span>
                <strong className="spec-value" style={{ color: 'var(--color-primary)' }}>
                  {formatRp(estimatedTotal)}
                </strong>
              </div>
              <Button type="submit" variant="primary" fullWidth>
                Buat Order (Demo)
              </Button>
            </form>
          </section>
        </div>

        <section className="card-box">
          <div className="card-box-pad" style={{ borderBottom: '1px solid var(--color-outline-variant)' }}>
            <h2 className="section-title">Riwayat Order Saya</h2>
            <p className="section-subtitle">Menampilkan pesanan milik {profile?.name || 'Customer'} (Placeholder Agen 44)</p>
          </div>
          {loading ? (
            <div className="card-box-pad">Memuat riwayat order...</div>
          ) : orders.length === 0 ? (
            <div className="card-box-pad">Belum ada riwayat order.</div>
          ) : (
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Item</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((ord) => (
                    <tr key={ord.id}>
                      <td className="font-mono tabular-nums">#ORD-{ord.id}</td>
                      <td>
                        {(ord.items || []).map((it) => `${it.quantity}× ${it.product?.name || 'Switch'}`).join(', ')}
                      </td>
                      <td className="font-mono tabular-nums">{formatRp(ord.total)}</td>
                      <td>
                        <Badge variant={ord.status === 'completed' || ord.status === 'paid' ? 'black' : 'crimson'}>
                          {ord.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </AppTemplate>
  );
}
