import { useEffect, useState } from 'react';
import AppTemplate from '../templates/AppTemplate';
import Button from '../atoms/Button';
import Pagination from '../molecules/Pagination';
import { api, friendlyFieldErrors, generalErrorMessage } from '../../lib/api';
import { formatRp } from '../../data/switches';

const PAGE_SIZE = 10;

const EMPTY_FORM = {
  id: null,
  name: '',
  code: '',
  category_id: '',
  force: '',
  actuation: '',
  travel: '',
  sound: '',
  price: '',
  stock: '',
  image_url: '',
  description: '',
};

const PRODUCT_FIELD_LABELS = {
  code: 'Kode produk',
  name: 'Nama produk',
  category_id: 'Profil switch',
  force: 'Daya tekan',
  actuation: 'Aktuasi',
  travel: 'Jarak tempuh',
  sound: 'Karakter suara',
  price: 'Harga',
  stock: 'Stok',
  description: 'Deskripsi',
};

export default function AdminProductsPage({
  currentRoute,
  onNavigate,
  user,
  onLogout,
}) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 0 });

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [pRes, cRes] = await Promise.all([
        api.products.list({
          search: search.trim() || undefined,
          page,
          per_page: PAGE_SIZE,
        }),
        api.categories.list(),
      ]);
      if (Array.isArray(pRes?.data)) setProducts(pRes.data);
      if (Array.isArray(cRes?.data)) setCategories(cRes.data);
      setPagination({
        total: Number(pRes?.meta?.total || 0),
        totalPages: Number(pRes?.meta?.total_pages || 0),
      });
    } catch {
      setPagination({ total: 0, totalPages: 0 });
      setError('Gagal memuat data produk.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [search, page]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setFieldErrors({});
    const payload = {
      name: form.name,
      code: form.code,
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
      if (page !== 1) setPage(1);
      else await loadData();
    } catch (err) {
      setFieldErrors(friendlyFieldErrors(err, PRODUCT_FIELD_LABELS));
      setError(generalErrorMessage(err, PRODUCT_FIELD_LABELS, 'Gagal menyimpan produk'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Hapus produk "${name}"? Tindakan ini tidak dapat dibatalkan.`)) return;
    setError('');
    try {
      await api.products.remove(id);
      if (products.length === 1 && page > 1) setPage(page - 1);
      else await loadData();
    } catch (err) {
      setError(err.message || 'Gagal menghapus produk');
    }
  };

  return (
    <AppTemplate
      currentRoute={currentRoute}
      onNavigate={onNavigate}
      user={user}
      onLogout={onLogout}
    >
      <h1 className="section-title" style={{ fontSize: 32 }}>Manajemen Produk Switch</h1>

      {error && <div className="alert alert--error">{error}</div>}

      <div className="crud-grid">
        <div className="card-box">
          <div className="card-box-pad" style={{ borderBottom: '1px solid var(--color-outline-variant)', display: 'flex', justifyContent: 'space-between', gap: 12 }}>
            <input
              type="search"
              className="input"
              placeholder="Cari nama atau kode switch..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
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
                          <Button variant="outline" size="sm" onClick={() => handleDelete(p.id, p.name)}>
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

          <Pagination
            page={page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            onChange={setPage}
          />
        </div>

        <aside className="panel-column">
          <h2 className="section-title">{form.id ? `Edit #${form.id}` : 'Form Produk'}</h2>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="field">
                <label>Kode produk *</label>
                <input
                  className="input"
                  placeholder="Kode unik produk"
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  required
                />
                {fieldErrors.code && <span className="field-error">{fieldErrors.code}</span>}
              </div>
              <div className="field">
                <label>Nama produk *</label>
                <input
                  className="input"
                  placeholder="Crimson Linear"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
                {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
              </div>
            </div>

            <div className="field">
              <label>Profil switch *</label>
              <select
                className="select"
                value={form.category_id}
                onChange={(e) => setForm({ ...form, category_id: e.target.value ? Number(e.target.value) : '' })}
                required
              >
                <option value="" disabled>Pilih profil switch</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}{c.description ? ` — ${c.description}` : ''}
                  </option>
                ))}
              </select>
              {categories.length === 0 && (
                <span style={{ fontSize: 11, color: 'var(--color-outline)' }}>
                  Belum ada kategori. Tambahkan dulu di tab Kategori.
                </span>
              )}
              {fieldErrors.category_id && <span className="field-error">{fieldErrors.category_id}</span>}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              <div className="field">
                <label>Daya tekan (gf)</label>
                <input
                  type="number"
                  className="input"
                  placeholder="45"
                  value={form.force}
                  onChange={(e) => setForm({ ...form, force: e.target.value })}
                  required
                />
                {fieldErrors.force && <span className="field-error">{fieldErrors.force}</span>}
              </div>
              <div className="field">
                <label>Aktuasi (mm)</label>
                <input
                  type="number"
                  step="0.1"
                  className="input"
                  placeholder="2.0"
                  value={form.actuation}
                  onChange={(e) => setForm({ ...form, actuation: e.target.value })}
                  required
                />
                {fieldErrors.actuation && <span className="field-error">{fieldErrors.actuation}</span>}
              </div>
              <div className="field">
                <label>Jarak tempuh (mm)</label>
                <input
                  type="number"
                  step="0.1"
                  className="input"
                  placeholder="4.0"
                  value={form.travel}
                  onChange={(e) => setForm({ ...form, travel: e.target.value })}
                  required
                />
                {fieldErrors.travel && <span className="field-error">{fieldErrors.travel}</span>}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="field">
                <label>Harga (Rp) *</label>
                <input
                  type="number"
                  className="input"
                  placeholder="85000"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  required
                />
                {fieldErrors.price && <span className="field-error">{fieldErrors.price}</span>}
              </div>
              <div className="field">
                <label>Stok *</label>
                <input
                  type="number"
                  className="input"
                  placeholder="12"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  required
                />
                {fieldErrors.stock && <span className="field-error">{fieldErrors.stock}</span>}
              </div>
            </div>

            <div className="field">
              <label>Karakter suara</label>
              <input
                className="input"
                placeholder="Sunyi, Thocky, Crisp Click"
                maxLength={100}
                value={form.sound}
                onChange={(e) => setForm({ ...form, sound: e.target.value })}
              />
              {fieldErrors.sound && <span className="field-error">{fieldErrors.sound}</span>}
            </div>

            <div className="field">
              <label>Deskripsi</label>
              <textarea
                rows={2}
                className="textarea"
                placeholder="Switch linear halus untuk mengetik cepat."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
              {fieldErrors.description && <span className="field-error">{fieldErrors.description}</span>}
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
