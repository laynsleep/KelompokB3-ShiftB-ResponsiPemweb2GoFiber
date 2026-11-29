import { useEffect, useState } from 'react';
import AppTemplate from '../templates/AppTemplate';
import Badge from '../atoms/Badge';
import Button from '../atoms/Button';
import { api } from '../../lib/api';
import { FALLBACK_CATEGORIES, FALLBACK_PRODUCTS } from '../../data/switches';

export default function AdminCategoriesPage({
  currentRoute,
  onNavigate,
  user,
  cartCount,
  onLogout,
}) {
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [products, setProducts] = useState(FALLBACK_PRODUCTS);
  const [form, setForm] = useState({ id: null, name: '', description: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [cRes, pRes] = await Promise.all([api.categories.list(), api.products.list()]);
      if (Array.isArray(cRes?.data)) setCategories(cRes.data);
      if (Array.isArray(pRes?.data)) setProducts(pRes.data);
    } catch {
      setError('Backend tidak terhubung — menampilkan data kategori demo.');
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
      setError(err.message || 'Gagal menyimpan kategori');
      setFieldErrors(err.fieldErrors || {});
    }
  };

  const handleDelete = async (catId) => {
    setError('');
    try {
      const check = await api.products.list({ category: catId });
      if (Array.isArray(check?.data) && check.data.length > 0) {
        setError(`Kategori #${catId} masih dipakai oleh ${check.data.length} produk.`);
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
      cartCount={cartCount}
      onLogout={onLogout}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <span className="font-mono" style={{ fontSize: 12, color: 'var(--color-primary)' }}>
            GET / POST / PATCH / DELETE · /api/categories
          </span>
          <h1 className="section-title" style={{ fontSize: 32, marginTop: 4 }}>Manajemen Kategori Switch</h1>
        </div>
        <Button variant="primary" onClick={() => setForm({ id: null, name: '', description: '' })}>
          + Tambah Kategori
        </Button>
      </div>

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
                    <th>Produk (FE)</th>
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
                          <Button variant="outline" size="sm" onClick={() => handleDelete(cat.id)}>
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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 className="section-title">{form.id ? `Edit Kategori #${form.id}` : 'Form Kategori'}</h2>
            <Badge>POST / PATCH</Badge>
          </div>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="field">
              <label>name * (2–255 karakter)</label>
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
            </div>
            <div className="field">
              <label>description (≤ 1000 karakter)</label>
              <textarea rows={3} className="textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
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
