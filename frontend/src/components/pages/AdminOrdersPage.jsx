import { useEffect, useState } from 'react';
import AppTemplate from '../templates/AppTemplate';
import Badge from '../atoms/Badge';
import Button from '../atoms/Button';
import { api } from '../../lib/api';
import { FALLBACK_PRODUCTS, formatRp } from '../../data/switches';

const STATUS_OPTIONS = ['pending', 'paid', 'processing', 'shipped', 'completed', 'cancelled'];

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
  const [quantity, setQuantity] = useState(2);
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    setLoading(true);
    const res = await api.orders.list();
    setOrders(res?.data || []);
    setLoading(false);
  };

  useEffect(() => {
    async function init() {
      try {
        const pRes = await api.products.list();
        if (Array.isArray(pRes?.data) && pRes.data.length > 0) {
          setProducts(pRes.data);
          setProductId(pRes.data[0].id);
        }
      } catch {
        // Fallback products
      }
      await loadOrders();
    }
    init();
  }, []);

  const selectedProduct = products.find((p) => Number(p.id) === Number(productId)) || products[0];

  const handleCreateDemo = async (e) => {
    e.preventDefault();
    await api.orders.create({ items: [{ product_id: selectedProduct.id, quantity }] }, products);
    await loadOrders();
  };

  const handleStatusChange = async (id, status) => {
    await api.orders.updateStatus(id, status);
    await loadOrders();
  };

  const handleDelete = async (id) => {
    await api.orders.remove(id);
    await loadOrders();
  };

  return (
    <AppTemplate
      currentRoute={currentRoute}
      onNavigate={onNavigate}
      user={user}
      cartCount={cartCount}
      onLogout={onLogout}
    >
      <div className="alert">
        <strong>Mode Demo — Endpoint /api/orders Belum Tersedia di Backend.</strong> Menunggu kontrak final Agen 44. Pemilih item produk sudah memakai data kontrak <span className="font-mono">GET /api/products</span>.
      </div>

      <div>
        <h1 className="section-title" style={{ fontSize: 32 }}>Manajemen Pesanan (Order)</h1>
        <p className="section-subtitle">Pantau status pesanan, rincian item switch, serta buat pesanan uji dari daftar produk.</p>
      </div>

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
                    <th>Order ID</th>
                    <th>User &amp; Items</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((ord) => (
                    <tr key={ord.id}>
                      <td className="font-mono" style={{ color: 'var(--color-primary)' }}>#ORD-{ord.id} (Demo)</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>user_id: {ord.user_id} · {ord.customer_name || 'Customer'}</div>
                        <div style={{ fontSize: 12, color: 'var(--color-outline)' }}>
                          {(ord.items || []).map((i) => `${i.quantity}× ${i.product?.name} (${i.product?.code})`).join(', ')}
                        </div>
                      </td>
                      <td className="font-mono tabular-nums">{formatRp(ord.total)}</td>
                      <td>
                        <select
                          className="select"
                          style={{ minWidth: 120 }}
                          value={ord.status}
                          onChange={(e) => handleStatusChange(ord.id, e.target.value)}
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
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
            <h2 className="section-title">Buat Order (Demo)</h2>
            <Badge variant="crimson">POST /api/orders</Badge>
          </div>
          <form onSubmit={handleCreateDemo} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="field">
              <label>Pilih Produk (GET /api/products)</label>
              <select className="select" value={productId} onChange={(e) => setProductId(Number(e.target.value))}>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.code} — {p.name} ({formatRp(p.price)})</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>quantity</label>
              <input type="number" min={1} className="input" value={quantity} onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))} />
            </div>
            <div className="spec-item">
              <span className="spec-label">Estimasi Total</span>
              <strong className="spec-value" style={{ color: 'var(--color-primary)' }}>
                {formatRp((selectedProduct?.price || 0) * quantity)}
              </strong>
            </div>
            <Button type="submit" variant="primary" fullWidth>
              Simulasi Buat Order
            </Button>
          </form>
        </aside>
      </div>
    </AppTemplate>
  );
}
