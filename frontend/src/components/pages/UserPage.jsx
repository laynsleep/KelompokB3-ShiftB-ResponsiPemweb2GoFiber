import { useEffect, useState } from 'react';
import AppTemplate from '../templates/AppTemplate';
import Badge from '../atoms/Badge';
import Button from '../atoms/Button';
import {
  api,
  formatOrderDate,
  getOrderItemLabel,
  getOrderTotal,
} from '../../lib/api';
import { formatRp } from '../../data/switches';

const ORDER_BADGE_VARIANT = {
  paid: 'black',
  cancelled: 'crimson',
  pending: 'crimson',
};

export default function UserPage({
  currentRoute,
  onNavigate,
  user,
  onLogout,
}) {
  const [profile, setProfile] = useState(user);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadOrders = async () => {
    try {
      const res = await api.orders.list();
      setOrders(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      setError(err.message || 'Gagal memuat riwayat order');
    }
  };

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const meRes = await api.auth.me();
        if (active && meRes?.data) setProfile(meRes.data);
      } catch {
        // Gunakan profil dari sesi lokal jika backend tidak terhubung.
      }
      if (active) await loadOrders();
      if (active) setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const handleCancel = async (id) => {
    setError('');
    setMessage('');
    try {
      await api.orders.updateStatus(id, 'cancelled');
      setMessage(`Order #${id} dibatalkan.`);
      await loadOrders();
    } catch (err) {
      setError(err.message || 'Gagal membatalkan order');
    }
  };

  const isAdmin = profile?.role === 'admin';

  return (
    <AppTemplate
      currentRoute={currentRoute}
      onNavigate={onNavigate}
      user={profile}
      onLogout={onLogout}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <Badge variant="crimson">PORTAL AKUN · ROLE: {(profile?.role || 'customer').toUpperCase()}</Badge>
          <h1 className="section-title" style={{ fontSize: 32, marginTop: 8 }}>
            Profil &amp; Riwayat Order Saya
          </h1>
        </div>
      </div>

      {error && <div className="alert alert--error">{error}</div>}
      {message && <div className="alert">{message}</div>}

      <div className="crud-grid" style={{ gridTemplateColumns: '1fr 1.4fr' }}>
        <section className="panel-column">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 className="section-title">{profile?.name || 'Pengguna'}</h2>
              <p className="font-mono" style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--color-outline)' }}>
                {profile?.email || '-'}
              </p>
            </div>
            <Badge variant="crimson">{profile?.role || 'customer'}</Badge>
          </div>
          <div className="spec-item">
            <span className="spec-label">User ID</span>
            <span className="spec-value">#{profile?.id || '-'}</span>
          </div>
          <div className="spec-item">
            <span className="spec-label">Akses</span>
            <span className="spec-value">
              {isAdmin ? 'Manajemen toko & 3D Lab' : 'Katalog & 3D Lab'}
            </span>
          </div>
        </section>

        <section className="card-box">
          <div className="card-box-pad" style={{ borderBottom: '1px solid var(--color-outline-variant)' }}>
            <h2 className="section-title">Riwayat Order Saya</h2>
            <p className="section-subtitle">
              {isAdmin
                ? 'Menampilkan seluruh pesanan yang tercatat (akses admin).'
                : 'Hanya pesanan milik Anda yang ditampilkan.'}
            </p>
          </div>
          {loading ? (
            <div className="card-box-pad">Memuat riwayat order...</div>
          ) : orders.length === 0 ? (
            <div className="card-box-pad">Belum ada riwayat order.</div>
          ) : (
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Item</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Tanggal</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((ord) => (
                    <tr key={ord.id}>
                      <td className="font-mono tabular-nums">#{ord.id}</td>
                      <td>{getOrderItemLabel(ord)}</td>
                      <td className="font-mono tabular-nums">{formatRp(getOrderTotal(ord))}</td>
                      <td>
                        <Badge variant={ORDER_BADGE_VARIANT[ord.status] || 'default'}>
                          {ord.status}
                        </Badge>
                      </td>
                      <td className="font-mono" style={{ fontSize: 12, color: 'var(--color-outline)' }}>
                        {formatOrderDate(ord.created_at)}
                      </td>
                      <td>
                        {ord.status === 'pending' ? (
                          <Button variant="outline" size="sm" onClick={() => handleCancel(ord.id)}>
                            Batalkan
                          </Button>
                        ) : (
                          <span style={{ fontSize: 12, color: 'var(--color-outline)' }}>-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </AppTemplate>
  );
}
