import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Plus,
  Search,
  RotateCcw,
  ListTodo,
  CalendarDays,
  AlertTriangle,
  FolderKanban,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { Card, Badge, Avatar, EmptyState, Alert } from '../components/ui';
import {
  PRIORITY,
  TASK_STATUS,
  fmtDate,
  deadlineInfo,
  isOverdue,
  countOverdue,
  sortByDeadline,
  todayStr,
  canCreateTask,
  canCreateProject,
} from '../utils/helpers';

const STATUS_TABS = [
  { id: 'all', label: 'Semua' },
  { id: 'todo', label: 'Belum Dimulai' },
  { id: 'inprogress', label: 'Sedang Dikerjakan' },
  { id: 'done', label: 'Selesai' },
  { id: 'overdue', label: 'Terlambat' },
];

export const Tasks = () => {
  const { state, currentUser } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialStatus = (() => {
    if (searchParams.get('overdue') === '1') return 'overdue';
    const s = searchParams.get('status');
    return s && TASK_STATUS[s] ? s : 'all';
  })();

  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [projectFilter, setProjectFilter] = useState('all');
  const [onlyMine, setOnlyMine] = useState(false);

  const today = todayStr();
  const availableProjects = state.projects.filter((p) => canCreateTask(currentUser, p));

  const baseList = useMemo(() => {
    const query = q.trim().toLowerCase();
    return state.tasks
      .filter((t) => {
        const project = state.projects.find((p) => p.id === t.projectId);
        const assignee = state.users.find((u) => u.id === t.assigneeId);
        if (
          query &&
          !t.title.toLowerCase().includes(query) &&
          !(t.description || '').toLowerCase().includes(query) &&
          !(project?.name || '').toLowerCase().includes(query) &&
          !(assignee?.name || '').toLowerCase().includes(query)
        ) {
          return false;
        }
        if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
        if (projectFilter !== 'all' && t.projectId !== projectFilter) return false;
        if (onlyMine && t.assigneeId !== currentUser?.id) return false;
        return true;
      })
      .sort((a, b) => {
        const aDone = a.status === 'done' ? 1 : 0;
        const bDone = b.status === 'done' ? 1 : 0;
        if (aDone !== bDone) return aDone - bDone;
        return sortByDeadline(a, b);
      });
  }, [
    state.tasks,
    state.projects,
    state.users,
    q,
    priorityFilter,
    projectFilter,
    onlyMine,
    currentUser?.id,
  ]);

  const counts = useMemo(
    () => ({
      all: baseList.length,
      todo: baseList.filter((t) => t.status === 'todo').length,
      inprogress: baseList.filter((t) => t.status === 'inprogress').length,
      done: baseList.filter((t) => t.status === 'done').length,
      overdue: countOverdue(baseList),
    }),
    [baseList]
  );

  const list = useMemo(() => {
    if (statusFilter === 'all') return baseList;
    if (statusFilter === 'overdue') return baseList.filter((t) => isOverdue(t, today));
    return baseList.filter((t) => t.status === statusFilter);
  }, [baseList, statusFilter, today]);

  const hasFilter =
    q.trim() !== '' ||
    priorityFilter !== 'all' ||
    projectFilter !== 'all' ||
    onlyMine ||
    statusFilter !== 'all';

  const resetFilters = () => {
    setQ('');
    setStatusFilter('all');
    setPriorityFilter('all');
    setProjectFilter('all');
    setOnlyMine(false);
  };

  return (
    <div className="col" style={{ gap: 20 }}>
      <div className="page-head">
        <div>
          <span className="eyebrow">Ruang Kerja</span>
          <h2>Tugas</h2>
          <p className="muted">
            Cari, filter, dan buka detail seluruh tugas tim dalam satu daftar.
          </p>
        </div>
        <div className="page-actions">
          {availableProjects.length > 0 ? (
            <button className="btn btn-primary" onClick={() => navigate('/tasks/new')}>
              <Plus size={16} /> Tambah Tugas
            </button>
          ) : canCreateProject(currentUser) ? (
            <button className="btn btn-primary" onClick={() => navigate('/projects?new=1')}>
              <Plus size={16} /> Buat Proyek
            </button>
          ) : null}
        </div>
      </div>

      {availableProjects.length === 0 && !canCreateProject(currentUser) && (
        <Alert tone="info">
          Anda belum tergabung dalam proyek mana pun. Minta ketua proyek
          menambahkan Anda melalui halaman <b>Proyek &rarr; Anggota</b> agar
          dapat membuat tugas dan memperbarui status.
        </Alert>
      )}

      <div className="status-tabs" role="tablist" aria-label="Filter status tugas">
        {STATUS_TABS.map((tab) => (
          <button
            type="button"
            key={tab.id}
            role="tab"
            aria-selected={statusFilter === tab.id}
            className={`status-tab ${statusFilter === tab.id ? 'active' : ''} ${
              tab.id === 'overdue' && counts.overdue > 0 ? 'has-overdue' : ''
            }`}
            onClick={() => setStatusFilter(tab.id)}
          >
            <span>{tab.label}</span>
            <span className="status-tab-count">{counts[tab.id]}</span>
          </button>
        ))}
      </div>

      <div className="filter-bar card filter-card">
        <div className="search-input-wrap">
          <Search size={16} aria-hidden="true" />
          <input
            className="input"
            placeholder="Cari judul tugas, proyek, atau anggota..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Cari tugas"
          />
        </div>
        <select
          className="select"
          style={{ width: 'auto' }}
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
          aria-label="Filter proyek"
        >
          <option value="all">Semua Proyek</option>
          {state.projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <select
          className="select"
          style={{ width: 'auto' }}
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          aria-label="Filter prioritas"
        >
          <option value="all">Semua Prioritas</option>
          {Object.entries(PRIORITY).map(([key, val]) => (
            <option key={key} value={key}>
              {val.label}
            </option>
          ))}
        </select>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={onlyMine}
            onChange={(e) => setOnlyMine(e.target.checked)}
          />
          Tugas saya
        </label>
        {hasFilter && (
          <button className="btn btn-ghost btn-sm" onClick={resetFilters}>
            <RotateCcw size={14} /> Reset
          </button>
        )}
        <span className="filter-count">
          Menampilkan {list.length} dari {state.tasks.length} tugas
        </span>
      </div>

      <Card>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Nama Tugas</th>
                <th>Proyek</th>
                <th>Penanggung Jawab</th>
                <th>Prioritas</th>
                <th>Tenggat</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {list.map((t) => {
                const project = state.projects.find((p) => p.id === t.projectId);
                const assignee = state.users.find((u) => u.id === t.assigneeId);
                const info = deadlineInfo(t.deadline);
                const overdue = isOverdue(t, today);
                return (
                  <tr
                    key={t.id}
                    className="clickable-row"
                    onClick={() => navigate(`/tasks/${t.id}`)}
                  >
                    <td>
                      <div className="task-title-cell">
                        <b>{t.title}</b>
                        {t.description && (
                          <span className="muted small task-desc">{t.description}</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className="table-project">
                        <FolderKanban size={14} /> {project?.name || '-'}
                      </span>
                    </td>
                    <td>
                      {assignee ? (
                        <span className="table-user">
                          <Avatar name={assignee.name} size="sm" />
                          <span>{assignee.name}</span>
                        </span>
                      ) : (
                        <span className="muted">Belum ditugaskan</span>
                      )}
                    </td>
                    <td>
                      <Badge cls={PRIORITY[t.priority].cls}>{PRIORITY[t.priority].label}</Badge>
                    </td>
                    <td>
                      <div className="deadline-cell">
                        <span className={overdue ? 'text-danger' : ''}>
                          {overdue ? <AlertTriangle size={13} /> : <CalendarDays size={13} />}
                          {fmtDate(t.deadline)}
                        </span>
                        {info && t.status !== 'done' && (
                          <span className={`deadline-note tone-${info.tone}`}>
                            {info.label}
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      <Badge cls={TASK_STATUS[t.status].cls}>{TASK_STATUS[t.status].label}</Badge>
                    </td>
                    <td>
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/tasks/${t.id}`);
                        }}
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                );
              })}
              {list.length === 0 && (
                <tr>
                  <td colSpan={7}>
                    <EmptyState
                      compact
                      icon={hasFilter ? <Search size={24} /> : <ListTodo size={24} />}
                      title={
                        hasFilter ? 'Tidak ada tugas yang cocok' : 'Belum ada tugas'
                      }
                      text={
                        hasFilter
                          ? 'Coba ubah filter atau kata kunci pencarian untuk melihat tugas lainnya.'
                          : 'Tambahkan tugas pertama Anda melalui tombol Tambah Tugas atau dari halaman proyek.'
                      }
                      action={
                        hasFilter ? (
                          <button className="btn btn-outline btn-sm" onClick={resetFilters}>
                            <RotateCcw size={14} /> Reset Filter
                          </button>
                        ) : availableProjects.length > 0 ? (
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => navigate('/tasks/new')}
                          >
                            <Plus size={14} /> Tambah Tugas
                          </button>
                        ) : null
                      }
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
