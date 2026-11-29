import { useEffect, useState } from 'react';
import AppTemplate from '../templates/AppTemplate';
import Badge from '../atoms/Badge';
import Button from '../atoms/Button';
import {
  api,
  ORDER_STATUS_OPTIONS,
  formatOrderDate,
  getOrderItemLabel,
  getOrderTotal,
} from '../../lib/api';
import { FALLBACK_PRODUCTS, formatRp } from '../../data/switches';

export default function AdminOrdersPage({
  currentRoute,
  onNavigate,
  user,
  cartCount,
  onLogout,
}) {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState(FALLBACK_PRODUCTS);
  const [productId, setProductId] = useState(FALLBACK_PRODUCTS[0].id);
  const [buyerName, setBuyerName] = useState(user?.name || 'Administrator');
  const [quantity, setQuantity] = useState(2);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await api.orders.list();
      setOrders(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      setError(err.message || 'Gagal memuat daftar order');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const res = await api.products.list();
        if (active && Array.isArray(res?.data) && res.data.length > 0) {
          setProducts(res.data);
          setProductId(res.data[0].id);
        }
      } catch {
        // Fallback katalog lokal tetap dipakai saat backend offline.
      }
      if (active) await loadOrders();
    }
    init();
    return () => {
      active = false;
    };
  }, []);

  const selectedProduct =
    products.find((p) => Number(p.id) === Number(productId)) || products[0];

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    setFieldErrors({});
    try {
      await api.orders.create({
        product_id: Number(productId),
        buyer_name: buyerName.trim(),
        quantity: Number(quantity),
      });
      setMessage('Order berhasil dibuat. Stok produk telah dikurangi.');
      await loadOrders();
    } catch (err) {
      setError(err.message || 'Gagal membuat order');
      setFieldErrors(err.fieldErrors || {});
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    setError('');
    setMessage('');
    try {
      await api.orders.updateStatus(id, status);
      setMessage(`Status order #${id} diperbarui menjadi ${status}.`);
      await loadOrders();
    } catch (err) {
      setError(err.message || 'Gagal memperbarui status order');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(`Hapus order #${id}? Stok produk akan dikembalikan.`)) return;
    setError('');
    setMessage('');
    try {
      await api.orders.remove(id);
      setMessage(`Order #${id} dihapus. Stok produk dikembalikan.`);
      await loadOrders();
    } catch (err) {
      setError(err.message || 'Gagal menghapus order');
    }
  };

  return (
    <AppTemplate
      currentRoute={currentRoute}
      onNavigate={onNavigate}
      user={user}
      cartCount={cartCount}
      onLogout={onLogout}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <span className="font-mono" style={{ fontSize: 12, color: 'var(--color-primary)' }}>
            GET / POST / PATCH / DELETE · /api/orders
          </span>
          <h1 className="section-title" style={{ fontSize: 32, marginTop: 4 }}>
            Manajemen Pesanan (Order)
          </h1>
          <p className="section-subtitle">
            Pantau semua pesanan, ubah status pembayaran, dan buat order uji dari produk yang tersedia.
          </p>
        </div>
        <Badge variant="crimson">ADMIN · JWT</Badge>
      </div>

      {error && <div className="alert alert--error">{error}</div>}
      {message && <div className="alert">{message}</div>}

      <div className="crud-grid">
        <div className="card-box">
          {loading ? (
            <div className="card-box-pad">Memuat daftar order...</div>
          ) : orders.length === 0 ? (
            <div className="card-box-pad">Belum ada pesanan.</div>
          ) : (
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Pembeli</th>
                    <th>Produk</th>
                    <th>Jumlah</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Tanggal</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((ord) => (
                    <tr key={ord.id}>
                      <td className="font-mono" style={{ color: 'var(--color-primary)' }}>
                        #{ord.id}
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>
                          {ord.buyer_name || ord.user?.name || '-'}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--color-outline)' }}>
                          user_id: {ord.user_id}
                        </div>
                      </td>
                      <td>
                        <div>{getOrderItemLabel(ord)}</div>
                      </td>
                      <td className="font-mono tabular-nums">{ord.quantity}</td>
                      <td className="font-mono tabular-nums">
                        {formatRp(getOrderTotal(ord))}
                      </td>
                      <td>
                        <select
                          className="select"
                          style={{ minWidth: 120 }}
                          value={ord.status}
                          onChange={(e) => handleStatusChange(ord.id, e.target.value)}
                        >
                          {ORDER_STATUS_OPTIONS.map((status) => (
                            <option key={status.value} value={status.value}>
                              {status.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="font-mono" style={{ fontSize: 12, color: 'var(--color-outline)' }}>
                        {formatOrderDate(ord.created_at)}
                      </td>
                      <td>
                        <Button variant="outline" size="sm" onClick={() => handleDelete(ord.id)}>
                          Hapus
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <aside className="panel-column">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 className="section-title">Buat Order</h2>
            <Badge variant="crimson">POST /api/orders</Badge>
          </div>
          <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="field">
              <label htmlFor="admin-order-product">Pilih Produk (GET /api/products)</label>
              <select
                id="admin-order-product"
                className="select"
                value={productId}
                onChange={(e) => setProductId(Number(e.target.value))}
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.code} — {p.name} ({formatRp(p.price)} · stok {p.stock ?? 0})
                  </option>
                ))}
              </select>
              {fieldErrors.product_id && (
                <span className="field-error">{fieldErrors.product_id}</span>
              )}
            </div>
            <div className="field">
              <label htmlFor="admin-order-buyer">Nama pembeli *</label>
              <input
                id="admin-order-buyer"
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
              <label htmlFor="admin-order-qty">Quantity</label>
              <input
                id="admin-order-qty"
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
                {formatRp((selectedProduct?.price || 0) * quantity)}
              </strong>
            </div>
            <p className="section-subtitle" style={{ margin: 0 }}>
              Total final dihitung backend dari harga produk. Stok berkurang saat order dibuat dan
              kembali saat order dihapus.
            </p>
            <Button type="submit" variant="primary" fullWidth disabled={saving}>
              {saving ? 'Menyimpan...' : 'Buat Order'}
            </Button>
          </form>
        </aside>
      </div>
    </AppTemplate>
  );
}
