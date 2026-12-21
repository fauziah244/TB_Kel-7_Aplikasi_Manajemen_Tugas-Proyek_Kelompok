import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FolderKanban, UserPlus } from 'lucide-react';
import { useApp } from '../store/AppContext';

export const Register = () => {
  const { register } = useApp();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [role, setRole] = useState('member');
  const [error, setError] = useState('');

  const submit = (e) => {
    e.preventDefault();
    if (!name || !email || !password || !confirm) { setError('Semua field wajib diisi.'); return; }
    if (password.length < 6) { setError('Password minimal 6 karakter.'); return; }
    if (password !== confirm) { setError('Password dan konfirmasi tidak sama.'); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { setError('Format email tidak valid.'); return; }
    const err = register(name, email, password, role);
    if (err) { setError(err); return; }
    navigate('/');
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
          <div className="logo-mark" style={{ width: 52, height: 52 }}><FolderKanban size={26} /></div>
        </div>
        <div className="auth-title">Buat Akun</div>
        <div className="auth-sub">Daftar untuk bergabung dengan tim</div>
        <form onSubmit={submit}>
          <div className="field"><label className="label">Nama Lengkap</label>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div className="field"><label className="label">Email</label>
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <div className="form-row">
            <div className="field"><label className="label">Password</label>
              <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
            <div className="field"><label className="label">Konfirmasi Password</label>
              <input className="input" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} /></div>
          </div>
          <div className="field">
            <label className="label">Pilihan Peran</label>
            <select className="select" value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="member">Anggota Tim</option>
              <option value="lead">Ketua Proyek</option>
            </select>
          </div>
          {error && <div className="form-error mb">{error}</div>}
          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}><UserPlus size={16} /> Daftar</button>
        </form>
        <p className="muted mt" style={{ textAlign: 'center' }}>Sudah punya akun? <Link to="/login">Masuk</Link></p>
      </div>
    </div>
  );
};
