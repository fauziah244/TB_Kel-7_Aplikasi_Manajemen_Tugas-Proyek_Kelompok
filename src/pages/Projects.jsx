import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FolderKanban, Plus, Search, Pencil, Trash2, FolderOpen, ListTodo } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { Card, Badge, ProgressBar, Modal } from '../components/ui';
import { ProjectForm } from '../components/ProjectForm';
import { PROJECT_STATUS, projectProgress, fmtDate } from '../utils/helpers';

const canManage = (u) => u?.role === 'lead';

export const Projects = () => {
  const { state, currentUser, addProject, updateProject, deleteProject } = useApp();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const list = useMemo(() => {
    let l = state.projects.filter((p) => {
      if (q && !p.name.toLowerCase().includes(q.toLowerCase()) && !p.description.toLowerCase().includes(q.toLowerCase())) return false;
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (dateFilter !== 'all' && p.deadline !== dateFilter) return false;
      return true;
    });
    return l;
  }, [state.projects, q, statusFilter, dateFilter]);

  const deadlines = [...new Set(state.projects.map((p) => p.deadline).filter(Boolean))];
  const confirmDelete = () => {
    if (deleting) { deleteProject(deleting.id); setDeleting(null); }
  };

  return (
    <div className="col" style={{ gap: 20 }}>
      <div className="spread">
        <div>
          <h2>Proyek Saya</h2>
          <p className="muted">Kelola dan pantau seluruh proyek tim Anda</p>
        </div>
        {canManage(currentUser) && <button className="btn btn-primary" onClick={() => setCreating(true)}><Plus size={16} /> Buat Proyek Baru</button>}
      </div>

      <div className="filter-bar">
        <div className="topbar-search" style={{ maxWidth: 320 }}>
          <Search size={16} />
          <input className="input" style={{ paddingLeft: 34 }} placeholder="Cari proyek..." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="select" style={{ width: 'auto' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">Semua Status</option>
          <option value="active">Aktif</option>
          <option value="onhold">Tahan</option>
          <option value="completed">Selesai</option>
        </select>
        <select className="select" style={{ width: 'auto' }} value={dateFilter} onChange={(e) => setDateFilter(e.target.value)}>
          <option value="all">Semua Deadline</option>
          {deadlines.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>

      {list.length === 0 && <Card><p className="muted">Tidak ada proyek yang cocok.</p></Card>}
      <div className="grid grid-3">
        {list.map((p) => {
          const tasksP = state.tasks.filter((t) => t.projectId === p.id);
          const pct = projectProgress(tasksP);
          const owner = state.users.find((u) => u.id === p.ownerId);
          return (
            <Card key={p.id}>
              <div className="spread">
                <div className="row"><FolderKanban size={18} /><b>{p.name}</b></div>
                <Badge cls={PROJECT_STATUS[p.status].cls}>{PROJECT_STATUS[p.status].label}</Badge>
              </div>
              <p className="muted mt">{p.description || '-'}</p>
              <div className="row mt" style={{ gap: 14 }}>
                <span className="muted small">Ketua: {owner?.name || '-'}</span>
                <span className="muted small">Anggota: {p.members.length}</span>
                <span className="muted small">Tugas: {tasksP.length}</span>
              </div>
              <div className="mt">
                <div className="spread small"><span className="muted">Progress</span><span style={{ fontWeight: 700 }}>{pct}%</span></div>
                <ProgressBar value={pct} />
              </div>
              <div className="row mt muted small" style={{ justifyContent: 'space-between' }}>
                <span>Deadline: {fmtDate(p.deadline)}</span>
                <span>Start: {fmtDate(p.startDate)}</span>
              </div>
              <div className="row mt" style={{ justifyContent: 'flex-end' }}>
                <button className="btn btn-outline btn-sm" onClick={() => navigate('/projects/' + p.id)}>Lihat Detail</button>
                {canManage(currentUser) && <>
                  <button className="btn btn-ghost btn-sm" onClick={() => setEditing(p)}><Pencil size={14} /> Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => setDeleting(p)}><Trash2 size={14} /> Hapus</button>
                </>}
              </div>
            </Card>
          );
        })}
      </div>

      {creating && (
        <ProjectForm
          onCancel={() => setCreating(false)}
          onSubmit={(f) => { addProject(f); setCreating(false); }}
        />
      )}
      {editing && (
        <ProjectForm
          initial={editing}
          onCancel={() => setEditing(null)}
          onSubmit={(f) => { updateProject(editing.id, f); setEditing(null); }}
        />
      )}
      {deleting && (
        <Modal
          title="Konfirmasi Hapus Proyek"
          onClose={() => setDeleting(null)}
          footer={
            <>
              <button className="btn btn-outline" onClick={() => setDeleting(null)}>Batal</button>
              <button className="btn btn-danger" onClick={confirmDelete}>Hapus</button>
            </>
          }
        >
          <p>Apakah Anda yakin ingin menghapus proyek <b>{deleting.name}</b>? Semua tugas di proyek ini juga akan dihapus.</p>
        </Modal>
      )}
    </div>
  );
};
