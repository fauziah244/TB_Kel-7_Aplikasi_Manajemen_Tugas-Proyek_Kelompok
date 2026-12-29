import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, LogIn, ShieldCheck } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { AuthLayout } from '../components/AuthLayout';

const DEMO_ACCOUNTS = [
  {
    role: 'Ketua Proyek',
    name: 'Rizky Pratama',
    email: 'lead@teamflow.app',
    note: 'Dapat membuat proyek dan mengelola anggota.',
  },
  {
    role: 'Anggota Tim',
    name: 'Sari Wulandari',
    email: 'sari@teamflow.app',
    note: 'Dapat membuat tugas dan memperbarui status.',
  },
];

export const Login = () => {
  const { login } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');

  const submit = (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Email dan kata sandi wajib diisi.');
      return;
    }
    if (!login(email, password, remember)) {
      setError('Email atau kata sandi salah. Periksa kembali atau gunakan akun demo.');
      return;
    }
    navigate('/');
  };

  const useDemo = (demo) => {
    setEmail(demo.email);
    setPassword('password');
    setError('');
  };

  return (
    <AuthLayout>
      <div className="auth-kicker">Selamat datang kembali</div>
      <h2 className="auth-title">Masuk ke TeamFlow</h2>
      <p className="auth-sub">
        Gunakan akun Anda untuk melanjutkan pengelolaan proyek dan tugas.
      </p>

      <form onSubmit={submit} noValidate>
        <div className="field">
          <label className="field-label" htmlFor="login-email">
            <span className="label">Email</span>
            <input
              id="login-email"
              className="input"
              type="email"
              autoComplete="email"
              placeholder="nama@contoh.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
            />
          </label>
        </div>

        <div className="field">
          <label className="field-label" htmlFor="login-password">
            <span className="label">Kata Sandi</span>
            <span className="password-wrap">
              <input
                id="login-password"
                className="input"
                type={showPw ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Masukkan kata sandi"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
              />
              <button
                type="button"
                className="icon-btn icon-btn-sm password-toggle"
                onClick={() => setShowPw((v) => !v)}
                aria-label={showPw ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </span>
          </label>
        </div>

        <div className="row" style={{ justifyContent: 'space-between', marginBottom: 16 }}>
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            Ingat saya di perangkat ini
          </label>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <button
          className="btn btn-primary btn-block"
          style={{ justifyContent: 'center', marginTop: 4 }}
          type="submit"
        >
          <LogIn size={16} /> Masuk
        </button>
      </form>

      <p className="auth-switch">
        Belum punya akun? <Link to="/register">Daftar sekarang</Link>
      </p>

      <div className="demo-accounts">
        <div className="demo-title">
          <ShieldCheck size={15} /> Akun demo (kata sandi: <code>password</code>)
        </div>
        <div className="demo-grid">
          {DEMO_ACCOUNTS.map((demo) => (
            <button
              type="button"
              key={demo.email}
              className="demo-account"
              onClick={() => useDemo(demo)}
            >
              <span className="demo-role">{demo.role}</span>
              <span className="demo-name">{demo.name}</span>
              <span className="demo-email">{demo.email}</span>
              <span className="demo-note">{demo.note}</span>
              <span className="demo-use">Gunakan akun ini</span>
            </button>
          ))}
        </div>
        <p className="muted small" style={{ marginTop: 10 }}>
          Lupa kata sandi? Pada versi demo lokal ini, gunakan akun demo di atas
          atau minta ketua proyek membuatkan akun baru.
        </p>
      </div>
    </AuthLayout>
  );
};
