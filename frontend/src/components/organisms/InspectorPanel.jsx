import SectionTitle from '../atoms/SectionTitle';
import Badge from '../atoms/Badge';
import Button from '../atoms/Button';
import SpecList from '../molecules/SpecList';
import { formatRp } from '../../data/switches';

export default function InspectorPanel({
  stemType,
  spring,
  unitPrice,
  quantity,
  onChangeQuantity,
  onCreateOrder,
  saving = false,
  error = '',
}) {
  const specs = [
    { label: 'Tipe Switch', value: stemType.name },
    { label: 'Berat Spring', value: spring.weight },
    { label: 'Pre-Travel', value: stemType.preTravel },
    { label: 'Total Travel', value: stemType.totalTravel },
    { label: 'Karakter Suara', value: stemType.sound },
  ];

  const total = unitPrice * quantity;

  return (
    <aside className="panel-column" aria-label="Spesifikasi dan Estimasi Biaya">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <SectionTitle title="Spesifikasi Profile" />
        <Badge variant="crimson">{stemType.name}</Badge>
      </div>

      <SpecList items={specs} />

      <div
        style={{
          paddingTop: 14,
          borderTop: '1px solid var(--color-outline-variant)',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: 'var(--color-on-surface-variant)' }}>Harga Satuan</span>
          <strong className="font-mono tabular-nums">{formatRp(unitPrice)} / pcs</strong>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: 'var(--color-on-surface-variant)' }}>Jumlah (pcs)</span>
          <div className="stepper">
            <button
              type="button"
              aria-label="Kurangi jumlah"
              onClick={() => onChangeQuantity(Math.max(10, quantity - 10))}
            >
              -
            </button>
            <input
              type="number"
              min={10}
              max={500}
              step={10}
              value={quantity}
              onChange={(e) => onChangeQuantity(Math.max(10, Number(e.target.value) || 10))}
            />
            <button
              type="button"
              aria-label="Tambah jumlah"
              onClick={() => onChangeQuantity(Math.min(500, quantity + 10))}
            >
              +
            </button>
          </div>
        </div>

        <div
          style={{
            padding: 14,
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--color-surface-low)',
            border: '1px solid var(--color-outline-variant)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
          }}
        >
          <span style={{ fontWeight: 600 }}>Estimasi Total</span>
          <strong
            className="font-mono tabular-nums"
            style={{ fontSize: 20, color: 'var(--color-primary)' }}
          >
            {formatRp(total)}
          </strong>
        </div>

        {error && <div className="alert alert--error">{error}</div>}

        <Button variant="primary" fullWidth onClick={onCreateOrder} disabled={saving}>
          {saving ? 'Membuat pesanan...' : 'Buat Pesanan dari Konfigurasi Ini'}
        </Button>
      </div>
    </aside>
  );
}
