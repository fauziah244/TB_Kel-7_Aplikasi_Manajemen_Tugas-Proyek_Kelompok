import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Save,
  Bell,
  Lock,
  ShieldCheck,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Database,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { Card, Field, Avatar, Badge, Alert, Modal } from '../components/ui';
import {
  ROLE_LABEL,
  ROLE_BADGE,
  NOTIF_OPTIONS,
  NOTIF_DEFAULTS,
} from '../utils/helpers';

export const Settings = () => {
  const { currentUser, updateProfile, resetData } = useApp();
  const navigate = useNavigate();

  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [oldPw, setOldPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [msg, setMsg] = useState(null);
  const [resetOpen, setResetOpen] = useState(false);

  const notifPrefs = { ...NOTIF_DEFAULTS, ...(currentUser?.notifications || {}) };

  const save = (e) => {
    e.preventDefault();
    setMsg(null);
    if (!name.trim()) {
      setMsg({ tone: 'error', text: 'Nama pengguna wajib diisi.' });
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) {
      setMsg({ tone: 'error', text: 'Format email tidak valid. Contoh: nama@kampus.ac.id' });
      return;
    }
    if (newPw) {
      if (oldPw !== currentUser?.password) {
        setMsg({ tone: 'error', text: 'Kata sandi lama tidak sesuai.' });
        return;
      }
      if (newPw.length < 6) {
        setMsg({ tone: 'error', text: 'Kata sandi baru minimal 6 karakter.' });
        return;
      }
      if (newPw !== confirmPw) {
        setMsg({ tone: 'error', text: 'Kata sandi baru dan konfirmasi tidak sama.' });
        return;
      }
    }
    const err = updateProfile({ name: name.trim(), email: email.trim() });
    if (err) {
      setMsg({ tone: 'error', text: err });
      return;
    }
    if (newPw) {
      const pwErr = updateProfile({ password: newPw });
      if (pwErr) {
        setMsg({ tone: 'error', text: pwErr });
        return;
      }
      setOldPw('');
      setNewPw('');
      setConfirmPw('');
    }
    setMsg({ tone: 'success', text: 'Perubahan akun berhasil disimpan.' });
  };

  const toggleNotif = (key, checked) => {
    updateProfile({ notifications: { ...notifPrefs, [key]: checked } });
  };

  const confirmReset = () => {
    setResetOpen(false);
    resetData();
    navigate('/login');
  };

  return (
    <div className="col" style={{ gap: 20 }}>
      <div className="page-head">
        <div>
          <span className="eyebrow">Akun</span>
          <h2>Pengaturan</h2>
          <p className="muted">
            Kelola informasi akun, keamanan kata sandi, dan preferensi notifikasi.
          </p>
        </div>
      </div>

      <div className="settings-layout">
        <div className="col" style={{ gap: 20 }}>
          <Card title="Informasi Akun" sub="Perbarui nama, email, atau kata sandi Anda">
            <form onSubmit={save} noValidate>
              <div className="profile-preview">
                <Avatar name={name || '?'} size="lg" />
                <div>
                  <div className="label">Foto Profil</div>
                  <div className="muted small">
                    Avatar dibuat otomatis dari inisial nama Anda.
                  </div>
                </div>
              </div>

              <div className="form-row">
                <Field label="Nama Pengguna" required>
                  <input
                    className="input"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (msg) setMsg(null);
                    }}
                    autoComplete="name"
                  />
                </Field>
                <Field label="Email" required>
                  <input
                    className="input"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (msg) setMsg(null);
                    }}
                    autoComplete="email"
                  />
                </Field>
              </div>

              <div className="form-divider">
                <span>
                  <Lock size={15} /> Ubah Kata Sandi
                </span>
              </div>
              <p className="muted small" style={{ marginBottom: 12 }}>
                Kosongkan semua kolom kata sandi jika tidak ingin mengubahnya.
              </p>

              <Field label="Kata Sandi Lama" hint="Wajib diisi jika ingin mengganti kata sandi.">
                <input
                  className="input"
                  type="password"
                  value={oldPw}
                  onChange={(e) => setOldPw(e.target.value)}
                  placeholder="Masukkan kata sandi saat ini"
                  autoComplete="current-password"
                />
              </Field>
              <div className="form-row">
                <Field label="Kata Sandi Baru">
                  <input
                    className="input"
                    type="password"
                    value={newPw}
                    onChange={(e) => setNewPw(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    autoComplete="new-password"
                  />
                </Field>
                <Field label="Konfirmasi Kata Sandi Baru">
                  <input
                    className="input"
                    type="password"
                    value={confirmPw}
                    onChange={(e) => setConfirmPw(e.target.value)}
                    placeholder="Ulangi kata sandi baru"
                    autoComplete="new-password"
                  />
                </Field>
              </div>

              {msg && <Alert tone={msg.tone}>{msg.text}</Alert>}

              <div className="form-actions" style={{ marginTop: 14 }}>
                <button className="btn btn-primary" type="submit">
                  <Save size={15} /> Simpan Perubahan
                </button>
              </div>
            </form>
          </Card>

          <Card
            title="Preferensi Notifikasi"
            sub="Pilih aktivitas yang ingin ditampilkan pada ikon lonceng"
            actions={
              <span className="saved-note">
                <CheckCircle2 size={14} /> Tersimpan otomatis
              </span>
            }
          >
            <div className="switch-list">
              {NOTIF_OPTIONS.map((opt) => (
                <label className="switch-row" key={opt.key}>
                  <span className="switch-icon">
                    <Bell size={17} />
                  </span>
                  <span className="switch-text">
                    <b>{opt.label}</b>
                    <span className="muted small">{opt.desc}</span>
                  </span>
                  <input
                    type="checkbox"
                    className="switch-input"
                    checked={notifPrefs[opt.key] !== false}
                    onChange={(e) => toggleNotif(opt.key, e.target.checked)}
                  />
                  <span className="switch-ui" aria-hidden="true" />
                </label>
              ))}
            </div>
            <p className="hint" style={{ marginTop: 12 }}>
              Pengingat tenggat mendesak selalu dihitung dari tugas aktif yang
              belum selesai di proyek Anda.
            </p>
          </Card>
        </div>

        <div className="col" style={{ gap: 20 }}>
          <Card title="Ringkasan Akun">
            <div className="account-summary">
              <Avatar name={currentUser?.name || '?'} size="lg" />
              <div style={{ minWidth: 0 }}>
                <b className="account-name">{currentUser?.name}</b>
                <div className="muted small" style={{ wordBreak: 'break-all' }}>
                  {currentUser?.email}
                </div>
                <Badge cls={ROLE_BADGE[currentUser?.role] || 'b-neutral'}>
                  {ROLE_LABEL[currentUser?.role] || 'Pengguna'}
                </Badge>
              </div>
            </div>
            <div className="divider" />
            <div className="account-perm">
              <ShieldCheck size={17} />
              <p className="muted small">
                {currentUser?.role === 'lead'
                  ? 'Sebagai Ketua Proyek, Anda dapat membuat proyek, mengelola anggota proyek, serta mengedit dan menghapus tugas di proyek milik Anda.'
                  : 'Sebagai Anggota Tim, Anda dapat membuat tugas dan memperbarui status di proyek yang diikuti, serta berkomentar dan mengunggah lampiran.'}
              </p>
            </div>
          </Card>

          <Card title="Penyimpanan Data" sub="Tentang data aplikasi demo ini">
            <div className="account-perm" style={{ marginBottom: 12 }}>
              <Database size={17} />
              <p className="muted small">
                Data proyek, tugas, dan akun disimpan di <b>penyimpanan lokal
                browser</b> perangkat ini. Tidak ada data yang dikirim ke server.
                Keluar dari akun tidak menghapus data.
              </p>
            </div>
            <div className="alert alert-warning" style={{ marginBottom: 12 }}>
              <AlertTriangle size={17} />
              <div>
                Mengembalikan data demo akan menghapus seluruh perubahan dan akun
                yang Anda buat, lalu mengembalikan contoh awal.
              </div>
            </div>
            <button
              type="button"
              className="btn btn-outline text-danger"
              onClick={() => setResetOpen(true)}
            >
              <RotateCcw size={15} /> Kembalikan Data Demo
            </button>
          </Card>
        </div>
      </div>

      {resetOpen && (
        <Modal
          title="Kembalikan Data Demo?"
          onClose={() => setResetOpen(false)}
          footer={
            <>
              <button className="btn btn-outline" onClick={() => setResetOpen(false)}>
                Batal
              </button>
              <button className="btn btn-danger" onClick={confirmReset}>
                <RotateCcw size={15} /> Ya, Kembalikan Data Demo
              </button>
            </>
          }
        >
          <p>
            Semua proyek, tugas, komentar, dan akun yang telah Anda buat akan
            dihapus dan diganti dengan data contoh awal. Anda akan keluar dari
            akun saat ini.
          </p>
        </Modal>
      )}
    </div>
  );
};
