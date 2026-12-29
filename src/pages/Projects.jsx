import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  FolderKanban,
  Plus,
  Search,
  Pencil,
  Trash2,
  ArrowRight,
  Users,
  CalendarDays,
  ListTodo,
  RotateCcw,
  AlertTriangle,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { Card, Badge, ProgressBar, Modal, EmptyState, Alert } from '../components/ui';
import { ProjectForm } from '../components/ProjectForm';
import {
  PROJECT_STATUS,
  projectProgress,
  fmtDate,
  deadlineInfo,
  daysUntil,
  todayStr,
  canCreateProject,
  canManageProject,
} from '../utils/helpers';

const DEADLINE_FILTERS = [
  { id: 'all', label: 'Semua Tenggat' },
  { id: 'overdue', label: 'Terlambat' },
  { id: 'soon', label: '7 Hari ke Depan' },
  { id: 'later', label: 'Lebih dari 7 Hari' },
];

const matchesDeadline = (project, filter, today) => {
  if (filter === 'all') return true;
  if (project.status === 'completed' || !project.deadline) return false;
  if (filter === 'overdue') return project.deadline < today;
  const days = daysUntil(project.deadline);
  if (filter === 'soon') return days !== null && days >= 0 && days <= 7;
  if (filter === 'later') return days !== null && days > 7;
  return true;
};

export const Projects = () => {
  const {
    state,
    currentUser,
    addProject,
    updateProject,
    deleteProject,
  } = useApp();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deadlineFilter, setDeadlineFilter] = useState('all');
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [creating, setCreating] = useState(
    () => searchParams.get('new') === '1' && canCreateProject(currentUser)
  );

  const canCreate = canCreateProject(currentUser);
  const today = todayStr();

  const closeCreate = () => {
    setCreating(false);
    if (searchParams.get('new')) {
      const next = new URLSearchParams(searchParams);
      next.delete('new');
      setSearchParams(next, { replace: true });
    }
  };

  const list = useMemo(() => {
    const query = q.trim().toLowerCase();
    return state.projects.filter((p) => {
      const owner = state.users.find((u) => u.id === p.ownerId);
      if (
        query &&
        !p.name.toLowerCase().includes(query) &&
        !(p.description || '').toLowerCase().includes(query) &&
        !(owner?.name || '').toLowerCase().includes(query)
      ) {
        return false;
      }
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (!matchesDeadline(p, deadlineFilter, today)) return false;
      return true;
    });
  }, [state.projects, state.users, q, statusFilter, deadlineFilter, today]);

  const hasFilter = q.trim() !== '' || statusFilter !== 'all' || deadlineFilter !== 'all';

  const resetFilters = () => {
    setQ('');
    setStatusFilter('all');
    setDeadlineFilter('all');
  };

  const confirmDelete = () => {
    if (!deleting) return;
    deleteProject(deleting.id);
    setDeleting(null);
  };

  const deletingTasks = deleting
    ? state.tasks.filter((t) => t.projectId === deleting.id).length
    : 0;

  return (
    <div className="col" style={{ gap: 20 }}>
      <div className="page-head">
        <div>
          <span className="eyebrow">Ruang Kerja</span>
          <h2>Proyek</h2>
          <p className="muted">
            Kelola proyek tim, pantau progres, dan buka detail tugas di setiap proyek.
          </p>
        </div>
        {canCreate && (
          <div className="page-actions">
            <button className="btn btn-primary" onClick={() => setCreating(true)}>
              <Plus size={16} /> Buat Proyek Baru
            </button>
          </div>
        )}
      </div>

      {!canCreate && (
        <Alert tone="info">
          Anda masuk sebagai <b>Anggota Tim</b>. Anda dapat membuat tugas dan
          memperbarui status di proyek yang diikuti. Pembuatan proyek dan
          pengelolaan anggota dilakukan oleh ketua proyek.
        </Alert>
      )}

      <div className="filter-bar card filter-card">
        <div className="search-input-wrap">
          <Search size={16} aria-hidden="true" />
          <input
            className="input"
            placeholder="Cari nama proyek, deskripsi, atau ketua..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Cari proyek"
          />
        </div>
        <select
          className="select"
          style={{ width: 'auto' }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter status proyek"
        >
          <option value="all">Semua Status</option>
          {Object.entries(PROJECT_STATUS).map(([key, val]) => (
            <option key={key} value={key}>
              {val.label}
            </option>
          ))}
        </select>
        <select
          className="select"
          style={{ width: 'auto' }}
          value={deadlineFilter}
          onChange={(e) => setDeadlineFilter(e.target.value)}
          aria-label="Filter tenggat proyek"
        >
          {DEADLINE_FILTERS.map((f) => (
            <option key={f.id} value={f.id}>
              {f.label}
            </option>
          ))}
        </select>
        {hasFilter && (
          <button className="btn btn-ghost btn-sm" onClick={resetFilters}>
            <RotateCcw size={14} /> Reset
          </button>
        )}
        <span className="filter-count">
          {list.length} dari {state.projects.length} proyek
        </span>
      </div>

      {list.length === 0 ? (
        <Card>
          <EmptyState
            icon={hasFilter ? <Search size={26} /> : <FolderKanban size={26} />}
            title={
              hasFilter
                ? 'Tidak ada proyek yang cocok'
                : canCreate
                  ? 'Belum ada proyek'
                  : 'Belum ada proyek yang dapat dilihat'
            }
            text={
              hasFilter
                ? 'Coba ubah kata kunci atau reset filter untuk melihat semua proyek.'
                : canCreate
                  ? 'Mulai dengan membuat proyek pertama, lalu tambahkan anggota dan tugas di dalamnya.'
                  : 'Proyek yang dibuat ketua tim akan muncul di halaman ini.'
            }
            action={
              hasFilter ? (
                <button className="btn btn-outline" onClick={resetFilters}>
                  <RotateCcw size={15} /> Reset Filter
                </button>
              ) : canCreate ? (
                <button className="btn btn-primary" onClick={() => setCreating(true)}>
                  <Plus size={15} /> Buat Proyek Pertama
                </button>
              ) : null
            }
          />
        </Card>
      ) : (
        <div className="grid grid-3">
          {list.map((p) => {
            const tasksP = state.tasks.filter((t) => t.projectId === p.id);
            const doneCount = tasksP.filter((t) => t.status === 'done').length;
            const pct = projectProgress(tasksP);
            const owner = state.users.find((u) => u.id === p.ownerId);
            const canManage = canManageProject(currentUser, p);
            const info = deadlineInfo(p.deadline);
            const overdue = p.status !== 'completed' && p.deadline && p.deadline < today;

            return (
              <article className="card project-card" key={p.id}>
                <div className="project-card-top">
                  <span className="project-card-icon">
                    <FolderKanban size={18} />
                  </span>
                  <Badge cls={PROJECT_STATUS[p.status].cls}>
                    {PROJECT_STATUS[p.status].label}
                  </Badge>
                </div>

                <h3 className="project-card-title">{p.name}</h3>
                <p className="muted project-card-desc">
                  {p.description || 'Belum ada deskripsi proyek.'}
                </p>

                <div className="project-card-meta">
                  <span>
                    <Users size={14} /> {p.members.length} anggota
                  </span>
                  <span>
                    <ListTodo size={14} /> {tasksP.length} tugas
                  </span>
                  <span className={overdue ? 'text-danger' : ''}>
                    {overdue ? <AlertTriangle size={14} /> : <CalendarDays size={14} />}
                    {fmtDate(p.deadline)}
                  </span>
                </div>

                {overdue && info && (
                  <div className="project-warning">
                    <AlertTriangle size={14} /> Proyek {info.label.toLowerCase()}
                  </div>
                )}

                <div className="project-card-progress">
                  <div className="spread small">
                    <span className="muted">Progres keseluruhan</span>
                    <b>{pct}%</b>
                  </div>
                  <ProgressBar value={pct} label={`Progres ${p.name}`} />
                  <div className="muted small">
                    {doneCount} dari {tasksP.length} tugas selesai
                  </div>
                </div>

                <div className="project-card-owner">
                  <span className="muted small">Ketua: </span>
                  <b className="small">{owner?.name || '-'}</b>
                </div>

                <div className="project-card-actions">
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => navigate(`/projects/${p.id}`)}
                  >
                    Lihat Detail <ArrowRight size={14} />
                  </button>
                  {canManage && (
                    <div className="row" style={{ gap: 4 }}>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => setEditing(p)}
                        aria-label={`Edit proyek ${p.name}`}
                      >
                        <Pencil size={14} /> Edit
                      </button>
                      <button
                        className="btn btn-ghost btn-sm text-danger"
                        onClick={() => setDeleting(p)}
                        aria-label={`Hapus proyek ${p.name}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {creating && (
        <ProjectForm
          onCancel={closeCreate}
          onSubmit={(form) => {
            addProject(form);
            closeCreate();
          }}
        />
      )}

      {editing && (
        <ProjectForm
          initial={editing}
          onCancel={() => setEditing(null)}
          onSubmit={(form) => {
            const err = updateProject(editing.id, form);
            if (!err) setEditing(null);
          }}
        />
      )}

      {deleting && (
        <Modal
          title="Hapus Proyek?"
          onClose={() => setDeleting(null)}
          footer={
            <>
              <button className="btn btn-outline" onClick={() => setDeleting(null)}>
                Batal
              </button>
              <button className="btn btn-danger" onClick={confirmDelete}>
                <Trash2 size={15} /> Ya, Hapus Proyek
              </button>
            </>
          }
        >
          <p>
            Proyek <b>{deleting.name}</b> beserta{' '}
            <b>{deletingTasks} tugas</b>, lampiran, komentar, dan diskusinya
            akan dihapus permanen.
          </p>
          <div className="alert alert-error" style={{ marginTop: 14 }}>
            Tindakan ini tidak dapat dibatalkan.
          </div>
        </Modal>
      )}
    </div>
  );
};
