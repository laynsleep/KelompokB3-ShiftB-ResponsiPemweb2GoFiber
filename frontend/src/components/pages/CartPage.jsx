import { useState } from 'react';
import AppTemplate from '../templates/AppTemplate';
import Button from '../atoms/Button';
import Badge from '../atoms/Badge';
import { api } from '../../lib/api';
import { formatRp } from '../../data/switches';

export default function CartPage({
  currentRoute,
  onNavigate,
  user,
  cart,
  onUpdateCartQty,
  onRemoveCartItem,
  onClearCart,
  onLogout,
}) {
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = cart.length > 0 ? 18000 : 0;
  const total = subtotal + shipping;
  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  const handleCheckout = async () => {
    if (!user) {
      onNavigate('/login');
      return;
    }
    setSubmitting(true);
    setMessage('');
    try {
      await api.orders.create(
        {
          items: cart.map((c) => ({ product_id: c.id, quantity: c.quantity })),
        },
        cart
      );
      onClearCart();
      setMessage('Order demo berhasil dibuat! Mengarahkan ke Akun Saya...');
      setTimeout(() => onNavigate('/account'), 900);
    } finally {
      setSubmitting(false);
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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="section-title" style={{ fontSize: 28 }}>Keranjang Belanja</h1>
          <p className="section-subtitle">Periksa daftar switch siap pakai maupun rakitan kustom 3D sebelum checkout.</p>
        </div>
        <Button variant="outline" onClick={() => onNavigate('/lab')}>
          + Rakit Custom Switch 3D
        </Button>
      </div>

      {message && <div className="alert">{message}</div>}

      {cart.length === 0 ? (
        <div className="card-box card-box-pad" style={{ textAlign: 'center', padding: 48 }}>
          <p style={{ margin: '0 0 16px', fontWeight: 600 }}>Keranjang belanja masih kosong.</p>
          <Button variant="primary" onClick={() => onNavigate('/catalog')}>
            Jelajahi Katalog Switch
          </Button>
        </div>
      ) : (
        <div className="crud-grid">
          <div className="card-box">
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Produk</th>
                    <th>Harga</th>
                    <th>Jumlah</th>
                    <th>Subtotal</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {cart.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{item.name}</div>
                        <div className="font-mono" style={{ fontSize: 12, color: 'var(--color-outline)' }}>
                          {item.specSummary || item.code}
                        </div>
                      </td>
                      <td className="font-mono tabular-nums">{formatRp(item.price)}</td>
                      <td>
                        <div className="stepper">
                          <button
                            type="button"
                            onClick={() => onUpdateCartQty(item.id, Math.max(10, item.quantity - 10))}
                          >
                            -
                          </button>
                          <input
                            type="number"
                            min={10}
                            step={10}
                            value={item.quantity}
                            onChange={(e) => onUpdateCartQty(item.id, Math.max(1, Number(e.target.value) || 1))}
                          />
                          <button
                            type="button"
                            onClick={() => onUpdateCartQty(item.id, item.quantity + 10)}
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td className="font-mono tabular-nums" style={{ fontWeight: 600 }}>
                        {formatRp(item.price * item.quantity)}
                      </td>
                      <td>
                        <Button variant="outline" size="sm" onClick={() => onRemoveCartItem(item.id)}>
                          Hapus
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <aside className="panel-column">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 className="section-title">Ringkasan</h2>
              <Badge variant="crimson">MODE DEMO</Badge>
            </div>
            <div className="spec-item">
              <span className="spec-label">Subtotal</span>
              <span className="spec-value tabular-nums">{formatRp(subtotal)}</span>
            </div>
            <div className="spec-item">
              <span className="spec-label">Pengiriman</span>
              <span className="spec-value tabular-nums">{formatRp(shipping)}</span>
            </div>
            <div className="spec-item">
              <span style={{ fontWeight: 700 }}>Total Pembayaran</span>
              <strong className="font-mono tabular-nums" style={{ fontSize: 20, color: 'var(--color-primary)' }}>
                {formatRp(total)}
              </strong>
            </div>
            <Button variant="primary" fullWidth disabled={submitting} onClick={handleCheckout}>
              {submitting ? 'Memproses...' : user ? 'Checkout (Demo)' : 'Masuk untuk Checkout'}
            </Button>
          </aside>
        </div>
      )}
    </AppTemplate>
  );
}
