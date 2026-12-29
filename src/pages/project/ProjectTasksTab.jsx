import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Pencil,
  Trash2,
  Plus,
  ListTodo,
  CalendarDays,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { Card, Badge, Modal, EmptyState, Avatar } from '../../components/ui';
import { TaskForm } from '../../components/TaskForm';
import {
  PRIORITY,
  TASK_STATUS,
  fmtDate,
  deadlineInfo,
  isOverdue,
  sortByDeadline,
  canCreateTask,
  canEditTask,
  canDeleteTask,
} from '../../utils/helpers';

export const ProjectTasksTab = ({ project }) => {
  const { state, currentUser, addTask, deleteTask, updateTask } = useApp();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [adding, setAdding] = useState(false);

  const canAdd = canCreateTask(currentUser, project);

  const list = useMemo(
    () =>
      state.tasks
        .filter((t) => t.projectId === project.id)
        .filter((t) => {
          const query = q.trim().toLowerCase();
          const assignee = state.users.find((u) => u.id === t.assigneeId);
          if (
            query &&
            !t.title.toLowerCase().includes(query) &&
            !(t.description || '').toLowerCase().includes(query) &&
            !(assignee?.name || '').toLowerCase().includes(query)
          ) {
            return false;
          }
          if (statusFilter !== 'all' && t.status !== statusFilter) return false;
          return true;
        })
        .sort(sortByDeadline),
    [state.tasks, state.users, project.id, q, statusFilter]
  );

  const totalProjectTasks = state.tasks.filter((t) => t.projectId === project.id).length;
  const hasFilter = q.trim() !== '' || statusFilter !== 'all';

  return (
    <div className="col" style={{ gap: 16 }}>
      <div className="filter-bar card filter-card" style={{ marginBottom: 0 }}>
        <div className="search-input-wrap">
          <Search size={16} aria-hidden="true" />
          <input
            className="input"
            placeholder="Cari tugas atau penanggung jawab..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Cari tugas dalam proyek"
          />
        </div>
        <select
          className="select"
          style={{ width: 'auto' }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter status tugas"
        >
          <option value="all">Semua Status</option>
          {Object.entries(TASK_STATUS).map(([key, val]) => (
            <option key={key} value={key}>
              {val.label}
            </option>
          ))}
        </select>
        {hasFilter && (
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setQ('');
              setStatusFilter('all');
            }}
          >
            <RotateCcw size={14} /> Reset
          </button>
        )}
        <span className="filter-count">
          {list.length} dari {totalProjectTasks} tugas
        </span>
        {canAdd && (
          <button
            className="btn btn-primary btn-sm"
            style={{ marginLeft: 'auto' }}
            onClick={() => setAdding(true)}
          >
            <Plus size={15} /> Tambah Tugas
          </button>
        )}
      </div>

      <Card>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Nama Tugas</th>
                <th>Penanggung Jawab</th>
                <th>Prioritas</th>
                <th>Tenggat</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {list.map((t) => {
                const assignee = state.users.find((u) => u.id === t.assigneeId);
                const info = deadlineInfo(t.deadline);
                const overdue = isOverdue(t);
                const canEdit = canEditTask(currentUser, t, project);
                const canDelete = canDeleteTask(currentUser, t, project);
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
                      {assignee ? (
                        <span className="table-user">
                          <Avatar name={assignee.name} size="sm" />
                          <span>{assignee.name}</span>
                        </span>
                      ) : (
                        <span className="text-danger small">Belum ditugaskan</span>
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
                      <div className="row table-actions" style={{ gap: 4 }}>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/tasks/${t.id}`);
                          }}
                        >
                          Lihat
                        </button>
                        {canEdit && (
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditing(t);
                            }}
                            aria-label={`Edit tugas ${t.title}`}
                            title="Edit tugas"
                          >
                            <Pencil size={14} />
                          </button>
                        )}
                        {canDelete && (
                          <button
                            className="btn btn-ghost btn-sm text-danger"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleting(t);
                            }}
                            aria-label={`Hapus tugas ${t.title}`}
                            title="Hapus tugas"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {list.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <EmptyState
                      compact
                      icon={hasFilter ? <Search size={24} /> : <ListTodo size={24} />}
                      title={
                        hasFilter ? 'Tidak ada tugas yang cocok' : 'Belum ada tugas di proyek ini'
                      }
                      text={
                        hasFilter
                          ? 'Ubah filter atau kata kunci pencarian untuk melihat tugas lainnya.'
                          : canAdd
                            ? 'Tambahkan tugas pertama dan tentukan penanggung jawabnya.'
                            : 'Tugas yang ditambahkan anggota proyek akan muncul di sini.'
                      }
                      action={
                        hasFilter ? (
                          <button
                            className="btn btn-outline btn-sm"
                            onClick={() => {
                              setQ('');
                              setStatusFilter('all');
                            }}
                          >
                            <RotateCcw size={14} /> Reset Filter
                          </button>
                        ) : canAdd ? (
                          <button className="btn btn-primary btn-sm" onClick={() => setAdding(true)}>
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

      {adding && (
        <TaskForm
          defaultProjectId={project.id}
          onCancel={() => setAdding(false)}
          onSubmit={(form) => {
            const created = addTask(form);
            if (created) setAdding(false);
          }}
        />
      )}

      {editing && (
        <TaskForm
          initial={editing}
          onCancel={() => setEditing(null)}
          onSubmit={(form) => {
            const err = updateTask(editing.id, form);
            if (!err) setEditing(null);
          }}
        />
      )}

      {deleting && (
        <Modal
          title="Hapus Tugas?"
          onClose={() => setDeleting(null)}
          footer={
            <>
              <button className="btn btn-outline" onClick={() => setDeleting(null)}>
                Batal
              </button>
              <button
                className="btn btn-danger"
                onClick={() => {
                  deleteTask(deleting.id);
                  setDeleting(null);
                }}
              >
                <Trash2 size={15} /> Ya, Hapus Tugas
              </button>
            </>
          }
        >
          <p>
            Tugas <b>{deleting.title}</b> beserta komentar dan lampirannya akan
            dihapus permanen dari proyek ini.
          </p>
        </Modal>
      )}
    </div>
  );
};
