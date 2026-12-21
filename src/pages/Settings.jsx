import React, { useState } from 'react';
import { Save } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { Card, Field } from '../components/ui';
import { Avatar } from '../components/ui';
import { fileSize } from '../utils/helpers';

export const Settings = () => {
  const { state, currentUser, updateProfile } = useApp();
  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [oldPw, setOldPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [notifs, setNotifs] = useState({ task: true, comment: true, deadline: true, activity: false });
  const [msg, setMsg] = useState('');

  const save = (e) => {
    e.preventDefault();
    if (!name.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { setMsg('Nama dan email tidak valid.'); return; }
    if (newPw) {
      if (newPw.length < 6) { setMsg('Password minimal 6 karakter.'); return; }
      if (newPw !== confirmPw) { setMsg('Password dan konfirmasi tidak sama.'); return; }
      if (oldPw !== currentUser?.password) { setMsg('Password lama salah.'); return; }
    }
    updateProfile({ name: name.trim(), email: email.trim() });
    if (newPw) updateProfile({ password: newPw });
    setMsg('Perubahan disimpan.');
  };

  return (
    <div className="col" style={{ gap: 20, maxWidth: 720 }}>
      <div>
        <h2>Pengaturan</h2>
        <p className="muted">Kelola informasi akun dan notifikasi</p>
      </div>
      <Card title="Informasi Akun">
        <form onSubmit={save}>
          <div className="row mb">
            <Avatar name={name || '?'} size="lg" />
            <div>
              <div className="label">Foto Profil</div>
              <div className="muted small">Avatar ditentukan dari nama pengguna.</div>
            </div>
          </div>
          <Field label="Nama Pengguna">
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="Email">
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Field label="Password Lama">
            <input className="input" type="password" value={oldPw} onChange={(e) => setOldPw(e.target.value)} placeholder="Kosongkan jika tidak mengubah" />
          </Field>
          <div className="form-row">
            <Field label="Password Baru">
              <input className="input" type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} />
            </Field>
            <Field label="Konfirmasi Password Baru">
              <input className="input" type="password" value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} />
            </Field>
          </div>
          {msg && <div className="form-error mb">{msg}</div>}
          <button className="btn btn-primary" type="submit"><Save size={15} /> Simpan Perubahan</button>
        </form>
      </Card>

      <Card title="Pengaturan Notifikasi">
        <div className="col" style={{ gap: 10 }}>
          {[
            ['task', 'Notifikasi tugas baru'],
            ['comment', 'Notifikasi komentar'],
            ['deadline', 'Notifikasi deadline'],
            ['activity', 'Notifikasi aktivitas'],
          ].map(([k, label]) => (
            <label key={k} className="checkbox-row">
              <input type="checkbox" checked={notifs[k]} onChange={(e) => setNotifs({ ...notifs, [k]: e.target.checked })} />
              {label}
            </label>
          ))}
        </div>
      </Card>
    </div>
  );
};
