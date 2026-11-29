import { useEffect, useState } from 'react';
import AppTemplate from '../templates/AppTemplate';
import Badge from '../atoms/Badge';
import Button from '../atoms/Button';
import {
  api,
  formatOrderDate,
  getOrderItemLabel,
  getOrderTotal,
} from '../../lib/api';
import { FALLBACK_PRODUCTS, formatRp } from '../../data/switches';

const ORDER_BADGE_VARIANT = {
  paid: 'black',
  cancelled: 'crimson',
  pending: 'crimson',
};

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
  const [buyerName, setBuyerName] = useState(user?.name || '');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const loadOrders = async () => {
    try {
      const res = await api.orders.list();
      setOrders(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      setError(err.message || 'Gagal memuat riwayat order');
    }
  };

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const meRes = await api.auth.me();
        if (active && meRes?.data) {
          setProfile(meRes.data);
          setBuyerName((prev) => prev || meRes.data.name || '');
        }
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
      if (active) await loadOrders();
      if (active) setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const selectedProduct =
    products.find((p) => Number(p.id) === Number(selectedProductId)) || products[0];
  const estimatedTotal = (selectedProduct?.price || 0) * quantity;

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    setFieldErrors({});
    try {
      await api.orders.create({
        product_id: Number(selectedProductId),
        buyer_name: buyerName.trim(),
        quantity: Number(quantity),
      });
      setMessage('Order berhasil dibuat.');
      await loadOrders();
    } catch (err) {
      setError(err.message || 'Gagal membuat order');
      setFieldErrors(err.fieldErrors || {});
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = async (id) => {
    setError('');
    setMessage('');
    try {
      await api.orders.updateStatus(id, 'cancelled');
      setMessage(`Order #${id} dibatalkan.`);
      await loadOrders();
    } catch (err) {
      setError(err.message || 'Gagal membatalkan order');
    }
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
          <h1 className="section-title" style={{ fontSize: 32, marginTop: 8 }}>
            Profil &amp; Riwayat Order Saya
          </h1>
        </div>
        <Button variant="primary" onClick={() => onNavigate('/lab')}>
          Buka Custom Lab 3D
        </Button>
      </div>

      {error && <div className="alert alert--error">{error}</div>}
      {message && <div className="alert">{message}</div>}

      <div className="crud-grid" style={{ gridTemplateColumns: '1fr 1.4fr' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <section className="panel-column">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 className="section-title">{profile?.name || 'Customer'}</h2>
                <p className="font-mono" style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--color-outline)' }}>
                  {profile?.email || '-'}
                </p>
              </div>
              <Badge variant="crimson">{profile?.role || 'customer'}</Badge>
            </div>
            <div className="spec-item">
              <span className="spec-label">User ID</span>
              <span className="spec-value">#{profile?.id || '-'}</span>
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
              <Badge variant="crimson">POST /api/orders</Badge>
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
                      {p.name} — {formatRp(p.price)} (stok {p.stock ?? 0})
                    </option>
                  ))}
                </select>
                {fieldErrors.product_id && (
                  <span className="field-error">{fieldErrors.product_id}</span>
                )}
              </div>
              <div className="field">
                <label htmlFor="cust-buyer">Nama pembeli *</label>
                <input
                  id="cust-buyer"
                  className="input"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  minLength={2}
                  required
                />
                {fieldErrors.buyer_name && (
                  <span className="field-error">{fieldErrors.buyer_name}</span>
                )}
              </div>
              <div className="field">
                <label htmlFor="cust-qty">Jumlah (pcs)</label>
                <input
                  id="cust-qty"
                  type="number"
                  min={1}
                  max={selectedProduct?.stock || undefined}
                  className="input"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                />
                {fieldErrors.quantity && (
                  <span className="field-error">{fieldErrors.quantity}</span>
                )}
              </div>
              <div className="spec-item">
                <span className="spec-label">Estimasi Total</span>
                <strong className="spec-value" style={{ color: 'var(--color-primary)' }}>
                  {formatRp(estimatedTotal)}
                </strong>
              </div>
              <Button type="submit" variant="primary" fullWidth disabled={saving}>
                {saving ? 'Menyimpan...' : 'Buat Order'}
              </Button>
            </form>
          </section>
        </div>

        <section className="card-box">
          <div className="card-box-pad" style={{ borderBottom: '1px solid var(--color-outline-variant)' }}>
            <h2 className="section-title">Riwayat Order Saya</h2>
            <p className="section-subtitle">
              Pesanan milik {profile?.name || 'Customer'} · hanya order Anda yang ditampilkan backend.
            </p>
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
                    <th>Tanggal</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((ord) => (
                    <tr key={ord.id}>
                      <td className="font-mono tabular-nums">#{ord.id}</td>
                      <td>{getOrderItemLabel(ord)}</td>
                      <td className="font-mono tabular-nums">{formatRp(getOrderTotal(ord))}</td>
                      <td>
                        <Badge variant={ORDER_BADGE_VARIANT[ord.status] || 'default'}>
                          {ord.status}
                        </Badge>
                      </td>
                      <td className="font-mono" style={{ fontSize: 12, color: 'var(--color-outline)' }}>
                        {formatOrderDate(ord.created_at)}
                      </td>
                      <td>
                        {ord.status === 'pending' ? (
                          <Button variant="outline" size="sm" onClick={() => handleCancel(ord.id)}>
                            Batalkan
                          </Button>
                        ) : (
                          <span style={{ fontSize: 12, color: 'var(--color-outline)' }}>-</span>
                        )}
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
