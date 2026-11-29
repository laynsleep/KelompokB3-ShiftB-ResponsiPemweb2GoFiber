import { useState } from 'react';
import Button from '../atoms/Button';
import { api } from '../../lib/api';

export default function LoginPage({ onNavigate, onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setFieldErrors({});
    try {
      const res = await api.auth.login({ email, password });
      const { token, user } = res.data;
      onLoginSuccess(token, user);
      onNavigate(user.role === 'admin' ? '/admin/products' : '/account');
    } catch (err) {
      setError(err.message || 'Email atau password salah');
      setFieldErrors(err.fieldErrors || {});
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = (role) => {
    const demoUser =
      role === 'admin'
        ? { id: 1, name: 'Admin Lab', email: 'admin@katak.id', role: 'admin' }
        : { id: 3, name: 'Raka Pratama', email: 'raka.pratama@email.id', role: 'customer' };
    onLoginSuccess('demo-jwt-token', demoUser);
    onNavigate(role === 'admin' ? '/admin/products' : '/account');
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-form-panel">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
              <span className="brand-mark" aria-hidden="true" />
              <span className="font-mono" style={{ fontSize: 12, fontWeight: 600 }}>SwitchLab</span>
            </div>
            <h1 style={{ margin: 0, fontFamily: 'var(--font-headline)', fontSize: 28 }}>Masuk</h1>
            <p style={{ margin: '6px 0 18px', color: 'var(--color-on-surface-variant)' }}>
              Akses rakitan switch 3D tersimpan dan riwayat pesananmu.
            </p>

            {error && <div className="alert alert--error" style={{ marginBottom: 12 }}>{error}</div>}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="field">
                <label htmlFor="login-email">Email</label>
                <input
                  id="login-email"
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
                <label htmlFor="login-password">Kata Sandi</label>
                <input
                  id="login-password"
                  type="password"
                  className="input"
                  placeholder="Masukkan kata sandi"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
              </div>

              <Button type="submit" variant="primary" fullWidth disabled={loading}>
                {loading ? 'Memproses...' : 'Masuk ke Lab'}
              </Button>
            </form>

            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <Button variant="outline" size="sm" fullWidth onClick={() => handleDemoLogin('customer')}>
                Demo Customer
              </Button>
              <Button variant="outline" size="sm" fullWidth onClick={() => handleDemoLogin('admin')}>
                Demo Admin
              </Button>
            </div>
            <p style={{ fontSize: 11, color: 'var(--color-outline)', margin: '6px 0 0' }}>
              Demo di atas hanya untuk pratinjau UI. Modul order memerlukan token asli dari login backend.
            </p>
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
            <span style={{ color: 'var(--color-on-surface-variant)' }}>Belum punya akun?</span>
            <button
              type="button"
              onClick={() => onNavigate('/register')}
              style={{ background: 'none', border: 'none', color: 'var(--color-primary)', fontWeight: 600 }}
            >
              Daftar sekarang
            </button>
          </div>
        </div>

        <div className="auth-visual-panel">
          <div className="auth-visual-media">
            <img src="/images/switch_linear_teal.jpg" alt="Switch Linear 3D" />
          </div>
          <div className="auth-visual-footer">
            <span>CUSTOM LAB 3D · SWITCHLAB</span>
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
