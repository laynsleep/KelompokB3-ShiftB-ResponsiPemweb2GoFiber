import { useEffect, useState } from 'react';
import AppTemplate from '../templates/AppTemplate';
import Badge from '../atoms/Badge';
import Button from '../atoms/Button';
import { api } from '../../lib/api';
import { FALLBACK_CATEGORIES, FALLBACK_PRODUCTS, formatRp } from '../../data/switches';

const EMPTY_FORM = {
  id: null,
  name: '',
  code: '',
  type: 'Linear',
  category_id: 1,
  force: 45,
  actuation: 2.0,
  travel: 4.0,
  sound: '',
  price: 85000,
  stock: 10,
  image_url: '',
  description: '',
};

export default function AdminProductsPage({
  currentRoute,
  onNavigate,
  user,
  cartCount,
  onLogout,
}) {
  const [products, setProducts] = useState(FALLBACK_PRODUCTS);
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [form, setForm] = useState(EMPTY_FORM);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [pRes, cRes] = await Promise.all([
        api.products.list({ search: search.trim() || undefined }),
        api.categories.list(),
      ]);
      if (Array.isArray(pRes?.data)) setProducts(pRes.data);
      if (Array.isArray(cRes?.data)) setCategories(cRes.data);
    } catch {
      setError('Backend tidak terhubung — menampilkan data produk demo.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [search]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setFieldErrors({});
    const payload = {
      name: form.name,
      code: form.code,
      type: form.type,
      category_id: Number(form.category_id),
      force: Number(form.force),
      actuation: Number(form.actuation),
      travel: Number(form.travel),
      sound: form.sound,
      price: Number(form.price),
      stock: Number(form.stock),
      image_url: form.image_url,
      description: form.description,
    };
    try {
      if (form.id) {
        await api.products.update(form.id, payload);
      } else {
        await api.products.create(payload);
      }
      setForm(EMPTY_FORM);
      await loadData();
    } catch (err) {
      setError(err.message || 'Gagal menyimpan produk');
      setFieldErrors(err.fieldErrors || {});
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.products.remove(id);
      await loadData();
    } catch (err) {
      setError(err.message || 'Gagal menghapus produk');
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
            GET / POST / PATCH / DELETE · /api/products
          </span>
          <h1 className="section-title" style={{ fontSize: 32, marginTop: 4 }}>Manajemen Produk Switch</h1>
        </div>
        <Button variant="primary" onClick={() => { setForm(EMPTY_FORM); setFieldErrors({}); }}>
          + Tambah Produk
        </Button>
      </div>

      {error && <div className="alert alert--error">{error}</div>}

      <div className="crud-grid">
        <div className="card-box">
          <div className="card-box-pad" style={{ borderBottom: '1px solid var(--color-outline-variant)', display: 'flex', justifyContent: 'space-between', gap: 12 }}>
            <input
              type="search"
              className="input"
              placeholder="Cari nama atau kode switch..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {loading ? (
            <div className="card-box-pad">Memuat data produk...</div>
          ) : products.length === 0 ? (
            <div className="card-box-pad">Belum ada produk switch.</div>
          ) : (
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Kode</th>
                    <th>Produk</th>
                    <th>Spec</th>
                    <th>Harga</th>
                    <th>Stok</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td className="font-mono" style={{ color: 'var(--color-primary)' }}>{p.code}</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{p.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--color-outline)' }}>{p.type} · {p.sound || 'Standar'}</div>
                      </td>
                      <td className="font-mono tabular-nums" style={{ fontSize: 12 }}>
                        {p.force} gf · {p.actuation}/{p.travel} mm
                      </td>
                      <td className="font-mono tabular-nums">{formatRp(p.price)}</td>
                      <td className="font-mono tabular-nums">{p.stock}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setForm({ ...p });
                              setFieldErrors({});
                            }}
                          >
                            Edit
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleDelete(p.id)}>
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
            <h2 className="section-title">{form.id ? `Edit #${form.id}` : 'Form Produk'}</h2>
            <Badge>snake_case</Badge>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="field">
                <label>code *</label>
                <input className="input" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required />
                {fieldErrors.code && <span className="field-error">{fieldErrors.code}</span>}
              </div>
              <div className="field">
                <label>type *</label>
                <select className="select" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  <option value="Linear">Linear</option>
                  <option value="Tactile">Tactile</option>
                  <option value="Clicky">Clicky</option>
                </select>
                {fieldErrors.type && <span className="field-error">{fieldErrors.type}</span>}
              </div>
            </div>

            <div className="field">
              <label>name *</label>
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
            </div>

            <div className="field">
              <label>category_id *</label>
              <select className="select" value={form.category_id} onChange={(e) => setForm({ ...form, category_id: Number(e.target.value) })}>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.id} — {c.name}</option>
                ))}
              </select>
              {fieldErrors.category_id && <span className="field-error">{fieldErrors.category_id}</span>}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              <div className="field">
                <label>force (gf)</label>
                <input type="number" className="input" value={form.force} onChange={(e) => setForm({ ...form, force: e.target.value })} required />
              </div>
              <div className="field">
                <label>actuation</label>
                <input type="number" step="0.1" className="input" value={form.actuation} onChange={(e) => setForm({ ...form, actuation: e.target.value })} required />
              </div>
              <div className="field">
                <label>travel</label>
                <input type="number" step="0.1" className="input" value={form.travel} onChange={(e) => setForm({ ...form, travel: e.target.value })} required />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="field">
                <label>price (Rp) *</label>
                <input type="number" className="input" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
                {fieldErrors.price && <span className="field-error">{fieldErrors.price}</span>}
              </div>
              <div className="field">
                <label>stock *</label>
                <input type="number" className="input" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required />
              </div>
            </div>

            <div className="field">
              <label>sound</label>
              <input className="input" value={form.sound} onChange={(e) => setForm({ ...form, sound: e.target.value })} />
            </div>

            <div className="field">
              <label>description</label>
              <textarea rows={2} className="textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>

            <Button type="submit" variant="primary" fullWidth disabled={saving}>
              {saving ? 'Menyimpan...' : 'Simpan Produk'}
            </Button>
          </form>
        </aside>
      </div>
    </AppTemplate>
  );
}
