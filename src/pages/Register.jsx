import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, UserPlus, Users, ShieldCheck } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { AuthLayout } from '../components/AuthLayout';

export const Register = () => {
  const { register } = useApp();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [role, setRole] = useState('member');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');

  const submit = (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !email.trim() || !password || !confirm) {
      setError('Semua kolom wajib diisi.');
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) {
      setError('Format email tidak valid. Contoh: nama@kampus.ac.id');
      return;
    }
    if (password.length < 6) {
      setError('Kata sandi minimal 6 karakter.');
      return;
    }
    if (password !== confirm) {
      setError('Kata sandi dan konfirmasi tidak sama.');
      return;
    }
    const err = register(name, email, password, role);
    if (err) {
      setError(err);
      return;
    }
    navigate('/');
  };

  return (
    <AuthLayout>
      <div className="auth-kicker">Buat akun baru</div>
      <h2 className="auth-title">Bergabung dengan TeamFlow</h2>
      <p className="auth-sub">
        Isi data diri Anda, lalu pilih peran yang sesuai.
      </p>

      <form onSubmit={submit} noValidate>
        <div className="field">
          <label className="field-label" htmlFor="reg-name">
            <span className="label">Nama Lengkap</span>
            <input
              id="reg-name"
              className="input"
              placeholder="Contoh: Nadya Putri"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
        </div>

        <div className="field">
          <label className="field-label" htmlFor="reg-email">
            <span className="label">Email</span>
            <input
              id="reg-email"
              className="input"
              type="email"
              placeholder="nama@kampus.ac.id"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
        </div>

        <div className="form-row">
          <div className="field">
            <label className="field-label" htmlFor="reg-password">
              <span className="label">Kata Sandi</span>
              <span className="password-wrap">
                <input
                  id="reg-password"
                  className="input"
                  type={showPw ? 'text' : 'password'}
                  placeholder="Minimal 6 karakter"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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
          <div className="field">
            <label className="field-label" htmlFor="reg-confirm">
              <span className="label">Konfirmasi Kata Sandi</span>
              <input
                id="reg-confirm"
                className="input"
                type={showPw ? 'text' : 'password'}
                placeholder="Ulangi kata sandi"
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
            </label>
          </div>
        </div>

        <div className="field">
          <span className="label">Pilih Peran</span>
          <div className="role-picker" role="radiogroup" aria-label="Pilih peran">
            <label className={`role-option ${role === 'member' ? 'selected' : ''}`}>
              <input
                type="radio"
                name="role"
                value="member"
                checked={role === 'member'}
                onChange={() => setRole('member')}
              />
              <span className="role-option-icon">
                <Users size={18} />
              </span>
              <span>
                <b>Anggota Tim</b>
                <span className="muted small">
                  Membuat tugas dan memperbarui status di proyek yang diikuti.
                </span>
              </span>
            </label>
            <label className={`role-option ${role === 'lead' ? 'selected' : ''}`}>
              <input
                type="radio"
                name="role"
                value="lead"
                checked={role === 'lead'}
                onChange={() => setRole('lead')}
              />
              <span className="role-option-icon">
                <ShieldCheck size={18} />
              </span>
              <span>
                <b>Ketua Proyek</b>
                <span className="muted small">
                  Membuat proyek serta mengelola anggota dan tugas pada proyek
                  miliknya.
                </span>
              </span>
            </label>
          </div>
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
          <UserPlus size={16} /> Daftar dan Masuk
        </button>
      </form>

      <p className="auth-switch">
        Sudah punya akun? <Link to="/login">Masuk di sini</Link>
      </p>
    </AuthLayout>
  );
};
