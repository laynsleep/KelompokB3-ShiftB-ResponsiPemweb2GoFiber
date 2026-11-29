import Badge from '../atoms/Badge';
import Button from '../atoms/Button';
import { formatRp } from '../../data/switches';

export default function SwitchTypeCard({ product, onInspect3D, onOrder }) {
  const imgSrc = product.image_url || '/images/switch_linear_teal.svg';
  return (
    <article className="switch-type-card">
      <div className="switch-type-card-img">
        <img src={imgSrc} alt={product.name} />
      </div>
      <div className="switch-type-card-body">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <Badge variant="crimson">{product.type}</Badge>
          <span className="font-mono tabular-nums" style={{ fontSize: 12, color: 'var(--color-outline)' }}>
            {product.code}
          </span>
        </div>

        <div>
          <h3 style={{ margin: 0, fontFamily: 'var(--font-headline)', fontSize: 18 }}>{product.name}</h3>
          <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--color-on-surface-variant)' }}>
            {product.description || `${product.force} gf · ${product.actuation} / ${product.travel} mm`}
          </p>
        </div>

        <div className="font-mono tabular-nums" style={{ fontSize: 12, color: 'var(--color-on-surface-variant)' }}>
          {product.force} gf · {product.actuation}/{product.travel} mm · {product.sound || 'Standar'}
        </div>

        <div
          style={{
            marginTop: 'auto',
            paddingTop: 12,
            borderTop: '1px solid var(--color-outline-variant)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
          }}
        >
          <strong className="font-mono tabular-nums" style={{ fontSize: 15, color: 'var(--color-primary)' }}>
            {formatRp(product.price)}
          </strong>
          <div style={{ display: 'flex', gap: 6 }}>
            {onOrder && (
              <Button
                variant="primary"
                size="sm"
                disabled={Number(product.stock) === 0}
                onClick={() => onOrder(product)}
              >
                Pesan
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={() => onInspect3D && onInspect3D(product)}>
              3D Lab
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}
