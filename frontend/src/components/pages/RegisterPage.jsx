import { useState } from 'react';
import Button from '../atoms/Button';
import { api, friendlyFieldErrors, generalErrorMessage } from '../../lib/api';

const FIELD_LABELS = { name: 'Nama', email: 'Email', password: 'Kata sandi' };

export default function RegisterPage({ onNavigate }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    setFieldErrors({});
    try {
      await api.auth.register({ name, email, password });
      setSuccess('Akun customer berhasil dibuat! Silakan masuk.');
      setTimeout(() => onNavigate('/login'), 1000);
    } catch (err) {
      setFieldErrors(friendlyFieldErrors(err, FIELD_LABELS));
      setError(generalErrorMessage(err, FIELD_LABELS, 'Registrasi gagal'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card auth-card--register">
        <div className="auth-form-panel">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <span className="brand-mark" aria-hidden="true" />
              <span className="font-mono" style={{ fontSize: 12, fontWeight: 600 }}>SwitchLab</span>
            </div>
            <h1 style={{ margin: 0, fontFamily: 'var(--font-headline)', fontSize: 28 }}>Daftar</h1>
            <p style={{ margin: '6px 0 14px', color: 'var(--color-on-surface-variant)' }}>
              Buat akun customer untuk menyimpan konfigurasi switch kustommu.
            </p>

            {error && <div className="alert alert--error" style={{ marginBottom: 10 }}>{error}</div>}
            {success && <div className="alert" style={{ marginBottom: 10 }}>{success}</div>}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="field">
                <label htmlFor="reg-name">Nama Lengkap</label>
                <input
                  id="reg-name"
                  type="text"
                  className="input"
                  placeholder="Nama panggilan atau lengkap"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
              </div>

              <div className="field">
                <label htmlFor="reg-email">Email</label>
                <input
                  id="reg-email"
                  type="email"
                  className="input"
                  placeholder="nama@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
              </div>

              <div className="field">
                <label htmlFor="reg-password">Kata Sandi</label>
                <input
                  id="reg-password"
                  type="password"
                  className="input"
                  placeholder="Min. 8 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
              </div>

              <Button type="submit" variant="primary" fullWidth disabled={loading}>
                {loading ? 'Mendaftar...' : 'Buat Akun'}
              </Button>
            </form>
          </div>

          <div
            style={{
              paddingTop: 14,
              borderTop: '1px solid var(--color-outline-variant)',
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 13,
            }}
          >
            <span style={{ color: 'var(--color-on-surface-variant)' }}>Sudah punya akun?</span>
            <button
              type="button"
              onClick={() => onNavigate('/login')}
              style={{ background: 'none', border: 'none', color: 'var(--color-primary)', fontWeight: 600 }}
            >
              Masuk sekarang
            </button>
          </div>
        </div>

        <div className="auth-visual-panel">
          <div className="auth-visual-media">
            <img src="/images/switch_tactile_amber.svg" alt="Switch Tactile 3D" />
          </div>
          <div className="auth-visual-footer">
            <span>SIMPAN PRESET 3D · BATCH 10 PCS</span>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              style={{ background: 'none', border: 'none', color: 'var(--color-primary)', fontWeight: 600 }}
            >
              Kembali ke Beranda
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
