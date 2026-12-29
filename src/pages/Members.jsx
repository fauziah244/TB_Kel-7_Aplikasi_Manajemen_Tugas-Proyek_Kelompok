import React, { useId, useMemo, useState } from 'react';
import {
  Search,
  UserPlus,
  Trash2,
  Users,
  ShieldCheck,
  RotateCcw,
  Save,
  AlertTriangle,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { Card, Avatar, Modal, Field, Badge, EmptyState, Alert } from '../components/ui';
import {
  ROLE_LABEL,
  ROLE_BADGE,
} from '../utils/helpers';

export const Members = () => {
  const { state, currentUser, deleteUser, addMember } = useApp();
  const [q, setQ] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [deleteError, setDeleteError] = useState('');

  const rawId = useId();
  const formId = `member-form-${rawId.replace(/[^a-zA-Z0-9]/g, '')}`;
  const [form, setForm] = useState({
    name: '',
    email: '',
    role: 'member',
    password: 'password',
  });
  const [error, setError] = useState('');

  const canManage = currentUser?.role === 'lead';

  const list = useMemo(
    () =>
      state.users
        .filter((u) => {
          const query = q.trim().toLowerCase();
          if (
            query &&
            !u.name.toLowerCase().includes(query) &&
            !u.email.toLowerCase().includes(query)
          ) {
            return false;
          }
          if (roleFilter !== 'all' && u.role !== roleFilter) return false;
          return true;
        })
        .sort((a, b) => {
          if (a.role !== b.role) return a.role === 'lead' ? -1 : 1;
          return a.name.localeCompare(b.name, 'id');
        }),
    [state.users, q, roleFilter]
  );

  const summary = useMemo(
    () => ({
      total: state.users.length,
      leads: state.users.filter((u) => u.role === 'lead').length,
      members: state.users.filter((u) => u.role === 'member').length,
    }),
    [state.users]
  );

  const hasFilter = q.trim() !== '' || roleFilter !== 'all';

  const closeAdd = () => {
    setAdding(false);
    setError('');
  };

  const openAdd = () => {
    setForm({ name: '', email: '', role: 'member', password: 'password' });
    setError('');
    setAdding(true);
  };

  const submitAdd = (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim() || !form.email.trim()) {
      setError('Nama dan email wajib diisi.');
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) {
      setError('Format email tidak valid. Contoh: nama@kampus.ac.id');
      return;
    }
    if (form.password.trim().length < 6) {
      setError('Kata sandi awal minimal 6 karakter.');
      return;
    }
    const err = addMember(form.name, form.email, form.role, form.password.trim());
    if (err) {
      setError(err);
      return;
    }
    closeAdd();
  };

  const projectCount = (userId) =>
    state.projects.filter(
      (p) => p.ownerId === userId || (p.members || []).includes(userId)
    ).length;

  const ownedProjects = deleting
    ? state.projects.filter((p) => p.ownerId === deleting.id)
    : [];
  const assignedTasks = deleting
    ? state.tasks.filter((t) => t.assigneeId === deleting.id)
    : [];

  const confirmDelete = () => {
    if (!deleting) return;
    const err = deleteUser(deleting.id);
    if (err) {
      setDeleteError(err);
      return;
    }
    setDeleting(null);
    setDeleteError('');
  };

  return (
    <div className="col" style={{ gap: 20 }}>
      <div className="page-head">
        <div>
          <span className="eyebrow">Tim &amp; Analitik</span>
          <h2>Anggota Tim</h2>
          <p className="muted">
            Kelola akun pengguna, peran, dan lihat keterlibatan setiap anggota di proyek.
          </p>
        </div>
        {canManage && (
          <div className="page-actions">
            <button className="btn btn-primary" onClick={openAdd}>
              <UserPlus size={16} /> Tambah Anggota
            </button>
          </div>
        )}
      </div>

      {!canManage && (
        <Alert tone="info">
          Anda dapat melihat daftar anggota tim. Penambahan dan penghapusan akun
          hanya dapat dilakukan oleh <b>Ketua Proyek</b>.
        </Alert>
      )}

      <div className="grid grid-3">
        <div className="card stat-card">
          <div className="stat-icon" style={{ background: 'rgba(91, 23, 37, 0.09)', color: '#5B1725' }}>
            <Users size={22} />
          </div>
          <div>
            <div className="stat-value">{summary.total}</div>
            <div className="stat-label">Total Akun</div>
            <div className="stat-hint">Terdaftar di ruang kerja ini</div>
          </div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon" style={{ background: 'rgba(217, 164, 65, 0.18)', color: '#9A6B12' }}>
            <ShieldCheck size={22} />
          </div>
          <div>
            <div className="stat-value">{summary.leads}</div>
            <div className="stat-label">Ketua Proyek</div>
            <div className="stat-hint">Dapat membuat proyek dan mengelola anggota</div>
          </div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon" style={{ background: 'rgba(31, 122, 85, 0.12)', color: '#1F7A55' }}>
            <Users size={22} />
          </div>
          <div>
            <div className="stat-value">{summary.members}</div>
            <div className="stat-label">Anggota Tim</div>
            <div className="stat-hint">Dapat membuat dan mengerjakan tugas</div>
          </div>
        </div>
      </div>

      <div className="filter-bar card filter-card">
        <div className="search-input-wrap">
          <Search size={16} aria-hidden="true" />
          <input
            className="input"
            placeholder="Cari nama atau email anggota..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Cari anggota"
          />
        </div>
        <select
          className="select"
          style={{ width: 'auto' }}
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          aria-label="Filter peran"
        >
          <option value="all">Semua Peran</option>
          <option value="lead">Ketua Proyek</option>
          <option value="member">Anggota Tim</option>
        </select>
        {hasFilter && (
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setQ('');
              setRoleFilter('all');
            }}
          >
            <RotateCcw size={14} /> Reset
          </button>
        )}
        <span className="filter-count">
          {list.length} dari {state.users.length} anggota
        </span>
      </div>

      <Card>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Anggota</th>
                <th>Email</th>
                <th>Peran</th>
                <th>Proyek</th>
                <th>Tugas</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {list.map((u) => {
                const assigned = state.tasks.filter((t) => t.assigneeId === u.id);
                const done = assigned.filter((t) => t.status === 'done').length;
                const isSelf = u.id === currentUser?.id;
                return (
                  <tr key={u.id}>
                    <td>
                      <span className="table-user">
                        <Avatar name={u.name} size="sm" />
                        <span>
                          <b>{u.name}</b>
                          {isSelf && (
                            <span className="badge b-gold" style={{ marginLeft: 6 }}>
                              Anda
                            </span>
                          )}
                        </span>
                      </span>
                    </td>
                    <td>
                      <span className="muted">{u.email}</span>
                    </td>
                    <td>
                      <Badge cls={ROLE_BADGE[u.role] || 'b-neutral'}>
                        {ROLE_LABEL[u.role] || 'Pengguna'}
                      </Badge>
                    </td>
                    <td>
                      <b>{projectCount(u.id)}</b> <span className="muted">proyek</span>
                    </td>
                    <td>
                      <b>{assigned.length}</b> <span className="muted">tugas</span>
                      {assigned.length > 0 && (
                        <span className="muted small"> · {done} selesai</span>
                      )}
                    </td>
                    <td>
                      {canManage && !isSelf ? (
                        <button
                          className="btn btn-ghost btn-sm text-danger"
                          onClick={() => {
                            setDeleteError('');
                            setDeleting(u);
                          }}
                          aria-label={`Hapus akun ${u.name}`}
                        >
                          <Trash2 size={14} /> Hapus
                        </button>
                      ) : (
                        <span className="muted small">{isSelf ? 'Akun aktif' : '-'}</span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {list.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <EmptyState
                      compact
                      icon={<Search size={24} />}
                      title="Tidak ada anggota yang cocok"
                      text="Coba kata kunci lain atau reset filter peran."
                      action={
                        <button
                          className="btn btn-outline btn-sm"
                          onClick={() => {
                            setQ('');
                            setRoleFilter('all');
                          }}
                        >
                          <RotateCcw size={14} /> Reset Filter
                        </button>
                      }
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {adding && (
        <Modal
          title="Tambah Anggota Baru"
          onClose={closeAdd}
          footer={
            <>
              <button type="button" className="btn btn-outline" onClick={closeAdd}>
                Batal
              </button>
              <button type="submit" form={formId} className="btn btn-primary">
                <Save size={15} /> Simpan Anggota
              </button>
            </>
          }
        >
          <form id={formId} onSubmit={submitAdd} noValidate>
            <Field label="Nama Lengkap" required>
              <input
                className="input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Contoh: Dimas Rizky"
                autoFocus
              />
            </Field>
            <Field label="Email" required>
              <input
                className="input"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="nama@kampus.ac.id"
              />
            </Field>
            <div className="form-row">
              <Field label="Peran" required>
                <select
                  className="select"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                >
                  <option value="member">Anggota Tim</option>
                  <option value="lead">Ketua Proyek</option>
                </select>
              </Field>
              <Field
                label="Kata Sandi Awal"
                required
                hint="Bagikan kata sandi ini kepada anggota. Minimal 6 karakter."
              >
                <input
                  className="input"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Minimal 6 karakter"
                />
              </Field>
            </div>
            <div className="alert alert-info">
              Anggota baru dapat langsung masuk menggunakan email dan kata sandi
              awal di atas. Setelah masuk, minta ketua proyek menambahkannya ke
              proyek yang sesuai melalui tab Anggota proyek.
            </div>
            {error && <Alert tone="error">{error}</Alert>}
          </form>
        </Modal>
      )}

      {deleting && (
        <Modal
          title="Hapus Akun Anggota?"
          onClose={() => {
            setDeleting(null);
            setDeleteError('');
          }}
          footer={
            <>
              <button
                className="btn btn-outline"
                onClick={() => {
                  setDeleting(null);
                  setDeleteError('');
                }}
              >
                Batal
              </button>
              <button className="btn btn-danger" onClick={confirmDelete}>
                <Trash2 size={15} /> Ya, Hapus Akun
              </button>
            </>
          }
        >
          <p>
            Akun <b>{deleting.name}</b> ({deleting.email}) akan dihapus permanen
            dan dikeluarkan dari seluruh proyek.
          </p>
          <div className="col" style={{ gap: 8, marginTop: 14 }}>
            {ownedProjects.length > 0 && (
              <div className="alert alert-warning">
                <AlertTriangle size={17} />
                <div>
                  <b>{ownedProjects.length} proyek</b> yang dimilikinya akan
                  dialihkan kepemilikannya kepada Anda.
                </div>
              </div>
            )}
            {assignedTasks.length > 0 && (
              <div className="alert alert-warning">
                <AlertTriangle size={17} />
                <div>
                  <b>{assignedTasks.length} tugas</b> yang ditugaskan kepadanya
                  akan menjadi belum ditugaskan.
                </div>
              </div>
            )}
          </div>
          {deleteError && (
            <div style={{ marginTop: 12 }}>
              <Alert tone="error">{deleteError}</Alert>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
};
