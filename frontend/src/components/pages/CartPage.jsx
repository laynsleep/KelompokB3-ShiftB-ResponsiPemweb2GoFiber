import { useState } from 'react';
import AppTemplate from '../templates/AppTemplate';
import Button from '../atoms/Button';
import Badge from '../atoms/Badge';
import { api } from '../../lib/api';
import { formatRp } from '../../data/switches';

function isCatalogProduct(item) {
  const id = Number(item.id);
  return Number.isFinite(id) && id > 0;
}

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
  const [buyerName, setBuyerName] = useState(user?.name || '');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Backend menghitung total dari harga produk; ongkir belum ada di modul order.
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const hasCustomItem = cart.some((item) => !isCatalogProduct(item));

  const handleCheckout = async () => {
    if (!user) {
      onNavigate('/login');
      return;
    }
    if (!buyerName.trim() || buyerName.trim().length < 2) {
      setError('Nama pembeli minimal 2 karakter.');
      return;
    }
    if (hasCustomItem) {
      setError(
        'Item rakitan 3D belum memiliki product_id di backend. Hapus item tersebut sebelum checkout.'
      );
      return;
    }
    if (cart.length === 0) return;

    setSubmitting(true);
    setMessage('');
    setError('');
    const succeeded = [];
    let failure = '';

    // Endpoint backend membuat satu order per product_id.
    for (const item of cart) {
      try {
        await api.orders.create({
          product_id: Number(item.id),
          buyer_name: buyerName.trim(),
          quantity: item.quantity,
        });
        succeeded.push(item.id);
      } catch (err) {
        failure = `${item.name}: ${err.message || 'gagal dibuat'}`;
        break;
      }
    }

    succeeded.forEach((id) => onRemoveCartItem(id));

    if (failure) {
      if (succeeded.length > 0) {
        setMessage(`${succeeded.length} order berhasil dibuat.`);
      }
      setError(`Checkout gagal pada ${failure}`);
    } else {
      onClearCart();
      setMessage(`${succeeded.length} order berhasil dibuat. Mengarahkan ke Akun Saya...`);
      setTimeout(() => onNavigate('/account'), 900);
    }
    setSubmitting(false);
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

      {error && <div className="alert alert--error">{error}</div>}
      {message && <div className="alert">{message}</div>}
      {hasCustomItem && !error && (
        <div className="alert">
          Rakitan 3D belum terdaftar sebagai produk di backend, sehingga tidak bisa di-checkout lewat
          modul order. Hapus item tersebut atau checkout produk katalog saja.
        </div>
      )}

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
              <Badge variant="crimson">/api/orders</Badge>
            </div>
            <div className="field">
              <label htmlFor="checkout-buyer">Nama pembeli *</label>
              <input
                id="checkout-buyer"
                className="input"
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                minLength={2}
                disabled={submitting}
              />
            </div>
            <div className="spec-item">
              <span className="spec-label">Subtotal</span>
              <span className="spec-value tabular-nums">{formatRp(total)}</span>
            </div>
            <div className="spec-item">
              <span style={{ fontWeight: 700 }}>Total Pembayaran</span>
              <strong className="font-mono tabular-nums" style={{ fontSize: 20, color: 'var(--color-primary)' }}>
                {formatRp(total)}
              </strong>
            </div>
            <p className="section-subtitle" style={{ margin: 0 }}>
              Setiap produk dibuat sebagai satu order. Total final dihitung backend dari harga produk.
            </p>
            <Button variant="primary" fullWidth disabled={submitting} onClick={handleCheckout}>
              {submitting ? 'Memproses...' : user ? 'Checkout' : 'Masuk untuk Checkout'}
            </Button>
          </aside>
        </div>
      )}
    </AppTemplate>
  );
}
