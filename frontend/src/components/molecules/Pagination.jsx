import Button from '../atoms/Button';

export default function Pagination({ page, totalPages, total = 0, onChange }) {
  if (!totalPages || totalPages < 1) return null;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: 12,
        marginTop: 16,
      }}
    >
      <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Sebelumnya
      </Button>
      <span className="font-mono tabular-nums" style={{ fontSize: 12, color: 'var(--color-outline)' }}>
        Halaman {page} / {totalPages} · {total} produk
      </span>
      <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>
        Berikutnya
      </Button>
    </div>
  );
}
