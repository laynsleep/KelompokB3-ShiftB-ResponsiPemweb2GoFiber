import { useState } from 'react';
import Button from '../atoms/Button';
import { api, friendlyFieldErrors, generalErrorMessage } from '../../lib/api';
import { formatRp } from '../../data/switches';

const FIELD_LABELS = { product_id: 'Produk', buyer_name: 'Nama pembeli', quantity: 'Jumlah' };

export default function ProductOrderPanel({ product, user, onNavigate, onClose }) {
  const [quantity, setQuantity] = useState(1);
  const [buyerName, setBuyerName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (quantity > Number(product.stock || 0)) {
      setError('Jumlah melebihi stok yang tersedia.');
      return;
    }

    setSaving(true);
    setError('');
    setFieldErrors({});
    try {
      await api.orders.create({
        product_id: product.id,
        buyer_name: buyerName.trim(),
        quantity: Number(quantity),
      });
      onClose();
      onNavigate('/account');
    } catch (err) {
      setFieldErrors(friendlyFieldErrors(err, FIELD_LABELS));
      setError(generalErrorMessage(err, FIELD_LABELS, 'Gagal membuat pesanan'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="card-box card-box-pad" style={{ marginBottom: 16 }}>
      {error && <div className="alert alert--error">{error}</div>}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 className="section-title" style={{ fontSize: 22 }}>Pesan {product.name}</h2>
          <p className="section-subtitle" style={{ margin: 0 }}>
            {product.code} · {formatRp(product.price)} / pcs · stok {product.stock ?? 0}
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={onClose}>
          Tutup
        </Button>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, marginTop: 16 }}>
        <div className="field">
          <label htmlFor="product-order-qty">Jumlah (pcs)</label>
          <input
            id="product-order-qty"
            type="number"
            min={1}
            max={product.stock || undefined}
            className="input"
            value={quantity}
            onChange={(e) => setQuantity(Math.min(Number(e.target.value) || 1, Number(product.stock) || 1))}
            required
          />
          {fieldErrors.quantity && <span className="field-error">{fieldErrors.quantity}</span>}
        </div>
        <div className="field">
          <label htmlFor="product-order-buyer">Nama pembeli</label>
          <input
            id="product-order-buyer"
            className="input"
            value={buyerName}
            onChange={(e) => setBuyerName(e.target.value)}
            minLength={2}
            required
          />
          {fieldErrors.buyer_name && <span className="field-error">{fieldErrors.buyer_name}</span>}
        </div>
        <div className="spec-item" style={{ gridColumn: '1 / -1' }}>
          <span className="spec-label">Estimasi Total</span>
          <strong className="spec-value" style={{ color: 'var(--color-primary)' }}>
            {formatRp(Number(product.price) * quantity)}
          </strong>
        </div>
        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8 }}>
          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? 'Menyimpan...' : 'Buat Pesanan'}
          </Button>
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
        </div>
      </form>
    </section>
  );
}
