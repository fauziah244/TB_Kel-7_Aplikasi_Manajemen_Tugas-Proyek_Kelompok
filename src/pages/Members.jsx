import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, UserPlus, Trash2, UserCheck, UserX } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { Card, Avatar, Modal, Field } from '../components/ui';

export const Members = () => {
  const { state, currentUser, deleteMember, addMember } = useApp();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const canManage = currentUser?.role === 'lead';

  const [form, setForm] = useState({ name: '', email: '', role: 'member' });
  const [error, setError] = useState('');

  const list = useMemo(() => state.users.filter((u) => {
    if (q && !(u.name.toLowerCase().includes(q.toLowerCase()) || u.email.toLowerCase().includes(q.toLowerCase()))) return false;
    if (roleFilter !== 'all' && u.role !== roleFilter) return false;
    return true;
  }), [state.users, q, roleFilter]);

  const taskCount = (id) => state.tasks.filter((t) => t.assigneeId === id).length;
  const actCount = (id) => state.activities.filter((a) => a.userId === id).length;

  const submitAdd = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) { setError('Nama dan email wajib diisi.'); return; }
    const err = addMember(form.name.trim(), form.email.trim(), form.role);
    if (err) { setError(err); return; }
    setAdding(false); setForm({ name: '', email: '', role: 'member' }); setError('');
  };

  return (
    <div className="col" style={{ gap: 20 }}>
      <div className="spread">
        <div>
          <h2>Anggota Tim</h2>
          <p className="muted">Manajemen anggota tim Anda</p>
        </div>
        {canManage && <button className="btn btn-primary" onClick={() => setAdding(true)}><UserPlus size={16} /> Tambah Anggota</button>}
      </div>

      <div className="filter-bar">
        <div className="topbar-search" style={{ maxWidth: 320 }}>
          <Search size={16} />
          <input className="input" style={{ paddingLeft: 34 }} placeholder="Cari anggota..." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="select" style={{ width: 'auto' }} value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option value="all">Semua Peran</option>
          <option value="lead">Ketua Proyek</option>
          <option value="member">Anggota Tim</option>
        </select>
      </div>

      <Card>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Foto Profil</th><th>Nama Anggota</th><th>Email</th><th>Peran</th><th>Jumlah Tugas</th><th>Status Aktivitas</th><th>Aksi</th></tr></thead>
            <tbody>
              {list.map((u) => (
                <tr key={u.id}>
                  <td><Avatar name={u.name} size="sm" /></td>
                  <td><b>{u.name}</b>{u.id === currentUser?.id && <span className="badge b-mustard" style={{ marginLeft: 6 }}>Anda</span>}</td>
                  <td>{u.email}</td>
                  <td><span className={`badge ${u.role === 'lead' ? 'b-burgundy' : 'b-cream'}`}>{u.role === 'lead' ? 'Ketua Proyek' : 'Anggota Tim'}</span></td>
                  <td>{taskCount(u.id)}</td>
                  <td><span className="badge b-gold">{actCount(u.id)} aktivitas</span></td>
                  <td>{canManage && u.id !== currentUser?.id && <button className="btn btn-danger btn-sm" onClick={() => setDeleting(u)}><Trash2 size={14} /></button>}</td>
                </tr>
              ))}
              {!list.length && <tr><td colSpan={7} className="muted" style={{ textAlign: 'center' }}>Tidak ada anggota.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>

      {adding && (
        <Modal title="Tambah Anggota" onClose={() => setAdding(false)}
          footer={<><button className="btn btn-outline" onClick={() => setAdding(false)}>Batal</button><button className="btn btn-primary" onClick={submitAdd}>Simpan</button></>}>
          <form onSubmit={submitAdd}>
            <Field label="Nama Anggota"><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
            <Field label="Email"><input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
            <Field label="Pilih Peran">
              <select className="select" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="member">Anggota Tim</option>
                <option value="lead">Ketua Proyek</option>
              </select>
            </Field>
            {error && <div className="form-error">{error}</div>}
          </form>
        </Modal>
      )}

      {deleting && (
        <Modal title="Konfirmasi Hapus Anggota" onClose={() => setDeleting(null)}
          footer={<><button className="btn btn-outline" onClick={() => setDeleting(null)}>Batal</button><button className="btn btn-danger" onClick={() => { deleteMember(deleting.id); setDeleting(null); }}>Hapus</button></>}>
          <p>Hapus anggota <b>{deleting.name}</b>?</p>
        </Modal>
      )}
    </div>
  );
};
