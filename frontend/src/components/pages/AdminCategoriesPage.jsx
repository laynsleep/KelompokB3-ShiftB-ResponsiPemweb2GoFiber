import { useEffect, useState } from 'react';
import AppTemplate from '../templates/AppTemplate';
import Button from '../atoms/Button';
import { api, friendlyFieldErrors, generalErrorMessage } from '../../lib/api';

const FIELD_LABELS = { name: 'Nama kategori', description: 'Deskripsi' };

export default function AdminCategoriesPage({
  currentRoute,
  onNavigate,
  user,
  onLogout,
}) {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ id: null, name: '', description: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [cRes, pRes] = await Promise.all([
        api.categories.list(),
        api.products.list({ per_page: 100 }),
      ]);
      if (Array.isArray(cRes?.data)) setCategories(cRes.data);
      if (Array.isArray(pRes?.data)) setProducts(pRes.data);
    } catch {
      setError('Gagal memuat data kategori.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const countProducts = (catId) => products.filter((p) => Number(p.category_id) === Number(catId)).length;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    try {
      const payload = { name: form.name, description: form.description };
      if (form.id) {
        await api.categories.update(form.id, payload);
      } else {
        await api.categories.create(payload);
      }
      setForm({ id: null, name: '', description: '' });
      await loadData();
    } catch (err) {
      setFieldErrors(friendlyFieldErrors(err, FIELD_LABELS));
      setError(generalErrorMessage(err, FIELD_LABELS, 'Gagal menyimpan kategori'));
    }
  };

  const handleDelete = async (catId, catName) => {
    if (!window.confirm(`Hapus kategori "${catName}"? Tindakan ini tidak dapat dibatalkan.`)) return;
    setError('');
    try {
      const check = await api.products.list({ category: catId, per_page: 1 });
      const used = Number(check?.meta?.total || 0);
      if (used > 0) {
        setError(`Kategori #${catId} masih dipakai oleh ${used} produk.`);
        return;
      }
      await api.categories.remove(catId);
      await loadData();
    } catch (err) {
      setError(err.message || 'Gagal menghapus kategori');
    }
  };

  return (
    <AppTemplate
      currentRoute={currentRoute}
      onNavigate={onNavigate}
      user={user}
      onLogout={onLogout}
    >
      <h1 className="section-title" style={{ fontSize: 32 }}>Manajemen Kategori Switch</h1>

      {error && <div className="alert alert--error">{error}</div>}

      <div className="crud-grid">
        <div className="card-box">
          {loading ? (
            <div className="card-box-pad">Memuat data kategori...</div>
          ) : categories.length === 0 ? (
            <div className="card-box-pad">Belum ada kategori switch.</div>
          ) : (
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Nama Kategori</th>
                    <th>Deskripsi</th>
                    <th>Jumlah Produk</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((cat) => (
                    <tr key={cat.id}>
                      <td className="font-mono" style={{ color: 'var(--color-primary)' }}>#{cat.id}</td>
                      <td style={{ fontWeight: 600 }}>{cat.name}</td>
                      <td>{cat.description || '-'}</td>
                      <td className="font-mono tabular-nums">{countProducts(cat.id)} produk</td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <Button variant="outline" size="sm" onClick={() => setForm({ ...cat })}>
                            Edit
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleDelete(cat.id, cat.name)}>
                            Hapus
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <aside className="panel-column">
          <h2 className="section-title">{form.id ? `Edit Kategori #${form.id}` : 'Form Kategori'}</h2>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="field">
              <label>Nama kategori *</label>
              <input
                className="input"
                placeholder="Linear"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
              {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
            </div>
            <div className="field">
              <label>Deskripsi</label>
              <textarea
                rows={3}
                className="textarea"
                placeholder="Switch mulus tanpa bump taktil maupun bunyi klik."
                maxLength={1000}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
              {fieldErrors.description && <span className="field-error">{fieldErrors.description}</span>}
            </div>
            <Button type="submit" variant="primary" fullWidth>
              Simpan Kategori
            </Button>
          </form>
        </aside>
      </div>
    </AppTemplate>
  );
}
