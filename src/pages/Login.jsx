import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FolderKanban, Eye, EyeOff, LogIn } from 'lucide-react';
import { useApp } from '../store/AppContext';

export const Login = () => {
  const { login } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');

  const submit = (e) => {
    e.preventDefault();
    if (!email || !password) { setError('Email dan password wajib diisi.'); return; }
    if (!login(email, password)) { setError('Email atau password salah.'); return; }
    navigate('/');
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
          <div className="logo-mark" style={{ width: 52, height: 52 }}><FolderKanban size={26} /></div>
        </div>
        <div className="auth-title">TeamFlow</div>
        <div className="auth-sub">Masuk untuk mengelola proyek dan tugas tim</div>
        <form onSubmit={submit}>
          <div className="field">
            <label className="label">Email</label>
            <input className="input" type="email" placeholder="anda@teamflow.app" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="field">
            <label className="label">Password</label>
            <div style={{ position: 'relative' }}>
              <input className="input" type={showPw ? 'text' : 'password'} placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} style={{ paddingRight: 40 }} />
              <button type="button" className="icon-btn" style={{ position: 'absolute', right: 4, top: 3 }} onClick={() => setShowPw(!showPw)}>
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          <div className="row" style={{ justifyContent: 'space-between', marginBottom: 14 }}>
            <label className="checkbox-row"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Ingat Saya</label>
            <a href="#" onClick={(e) => e.preventDefault()}>Lupa password?</a>
          </div>
          {error && <div className="form-error mb">{error}</div>}
          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}><LogIn size={16} /> Masuk</button>
        </form>
        <p className="muted mt" style={{ textAlign: 'center' }}>Belum punya akun? <Link to="/register">Daftar Sekarang</Link></p>
        <p className="muted small" style={{ textAlign: 'center', marginTop: 10 }}>Akun demo: lead@teamflow.app / password</p>
      </div>
    </div>
  );
};
