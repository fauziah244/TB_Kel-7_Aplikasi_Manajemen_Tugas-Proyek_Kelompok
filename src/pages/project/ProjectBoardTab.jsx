import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Paperclip,
  MessageSquare,
  GripVertical,
  Circle,
  PlayCircle,
  CheckCircle2,
  CalendarDays,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { Badge, Avatar, Alert } from '../../components/ui';
import { TaskForm } from '../../components/TaskForm';
import {
  PRIORITY,
  TASK_STATUS,
  fmtDate,
  deadlineInfo,
  isOverdue,
  sortByDeadline,
  canCreateTask,
  canUpdateTaskStatus,
} from '../../utils/helpers';

const COLS = [
  {
    id: 'todo',
    label: 'Belum Dimulai',
    icon: Circle,
    hint: 'Tugas yang sudah direncanakan tetapi belum mulai dikerjakan.',
  },
  {
    id: 'inprogress',
    label: 'Sedang Dikerjakan',
    icon: PlayCircle,
    hint: 'Tugas yang sedang berjalan saat ini.',
  },
  {
    id: 'done',
    label: 'Selesai',
    icon: CheckCircle2,
    hint: 'Tugas yang sudah selesai dikerjakan.',
  },
];

export const ProjectBoardTab = ({ project }) => {
  const { state, currentUser, updateTaskStatus, addTask } = useApp();
  const navigate = useNavigate();
  const [dragId, setDragId] = useState(null);
  const [dragOver, setDragOver] = useState(null);
  const [adding, setAdding] = useState(false);

  const tasks = useMemo(
    () =>
      state.tasks
        .filter((t) => t.projectId === project.id)
        .sort((a, b) => {
          const priorityWeight = { high: 0, medium: 1, low: 2 };
          const diff = priorityWeight[a.priority] - priorityWeight[b.priority];
          return diff !== 0 ? diff : sortByDeadline(a, b);
        }),
    [state.tasks, project.id]
  );

  const canCollaborate = canUpdateTaskStatus(currentUser, project);
  const canAdd = canCreateTask(currentUser, project);

  const handleDrop = (e, status) => {
    e.preventDefault();
    setDragOver(null);
    if (!canCollaborate) return;
    const id = dragId || e.dataTransfer.getData('text/plain');
    setDragId(null);
    if (!id) return;
    const task = tasks.find((t) => t.id === id);
    if (task && task.status !== status) {
      updateTaskStatus(id, status);
    }
  };

  return (
    <div className="col" style={{ gap: 16 }}>
      <div className="board-toolbar">
        <div className="row">
          <span className="board-hint-icon">
            <GripVertical size={16} />
          </span>
          <p className="muted small">
            {canCollaborate
              ? 'Seret kartu ke kolom lain atau gunakan menu status di kartu untuk memindahkan tugas.'
              : 'Anda hanya dapat melihat papan ini. Bergabunglah sebagai anggota proyek untuk memindahkan tugas.'}
          </p>
        </div>
        {canAdd && (
          <button className="btn btn-primary btn-sm" onClick={() => setAdding(true)}>
            <Plus size={15} /> Tambah Tugas
          </button>
        )}
      </div>

      {!canCollaborate && (
        <Alert tone="info">
          Papan tugas bersifat baca-saja untuk Anda. Status tugas hanya dapat
          diubah oleh anggota proyek.
        </Alert>
      )}

      <div className="kanban">
        {COLS.map((c) => {
          const ColIcon = c.icon;
          const colTasks = tasks.filter((t) => t.status === c.id);
          return (
            <section
              key={c.id}
              className={`kanban-col kanban-col-${c.id} ${
                dragOver === c.id && canCollaborate ? 'drag-over' : ''
              }`}
              onDragOver={(e) => {
                if (canCollaborate) e.preventDefault();
              }}
              onDragEnter={() => {
                if (canCollaborate) setDragOver(c.id);
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) setDragOver(null);
              }}
              onDrop={(e) => handleDrop(e, c.id)}
              aria-label={`Kolom ${c.label}`}
            >
              <div className="kanban-col-head">
                <div className="row" style={{ gap: 8 }}>
                  <ColIcon size={17} />
                  <h4>{c.label}</h4>
                  <span className="kanban-count">{colTasks.length}</span>
                </div>
                <p className="muted small kanban-col-hint">{c.hint}</p>
              </div>

              <div className="kanban-cards">
                {colTasks.map((t) => {
                  const assignee = state.users.find((u) => u.id === t.assigneeId);
                  const info = deadlineInfo(t.deadline);
                  const overdue = isOverdue(t);
                  return (
                    <article
                      key={t.id}
                      className={`kanban-card ${overdue ? 'overdue' : ''} ${
                        dragId === t.id ? 'dragging' : ''
                      }`}
                      draggable={canCollaborate}
                      onDragStart={(e) => {
                        if (!canCollaborate) return;
                        e.dataTransfer.setData('text/plain', t.id);
                        e.dataTransfer.effectAllowed = 'move';
                        setDragId(t.id);
                      }}
                      onDragEnd={() => {
                        setDragId(null);
                        setDragOver(null);
                      }}
                      onClick={() => navigate(`/tasks/${t.id}`)}
                    >
                      <div className="kanban-card-head">
                        <b>{t.title}</b>
                        {canCollaborate && <GripVertical size={15} className="drag-handle" />}
                      </div>
                      {t.description && (
                        <p className="muted small kanban-desc">{t.description}</p>
                      )}

                      <div className="kanban-tags">
                        <Badge cls={PRIORITY[t.priority].cls}>
                          {PRIORITY[t.priority].label}
                        </Badge>
                        {overdue && info && <Badge cls="b-danger">{info.label}</Badge>}
                      </div>

                      <div className="kanban-assignee">
                        {assignee ? (
                          <>
                            <Avatar name={assignee.name} size="sm" />
                            <span className="small">{assignee.name}</span>
                          </>
                        ) : (
                          <span className="small text-danger">Belum ditugaskan</span>
                        )}
                      </div>

                      <div className="kanban-card-foot">
                        <span className={`row small ${overdue ? 'text-danger' : 'muted'}`} style={{ gap: 5 }}>
                          {overdue ? <AlertTriangle size={13} /> : <CalendarDays size={13} />}
                          {fmtDate(t.deadline)}
                        </span>
                        <span className="row muted small" style={{ gap: 8 }}>
                          <span className="row" style={{ gap: 3 }} title="Jumlah komentar">
                            <MessageSquare size={13} /> {t.comments.length}
                          </span>
                          <span className="row" style={{ gap: 3 }} title="Jumlah lampiran">
                            <Paperclip size={13} /> {t.attachments.length}
                          </span>
                        </span>
                      </div>

                      <div
                        className="kanban-move"
                        onClick={(e) => e.stopPropagation()}
                        onDragStart={(e) => e.stopPropagation()}
                      >
                        <label className="small muted" htmlFor={`move-${t.id}`}>
                          Pindahkan ke
                        </label>
                        <div className="kanban-move-control">
                          <select
                            id={`move-${t.id}`}
                            className="select select-sm"
                            value={t.status}
                            disabled={!canCollaborate}
                            onChange={(e) => updateTaskStatus(t.id, e.target.value)}
                            aria-label={`Pindahkan status tugas ${t.title}`}
                          >
                            {Object.entries(TASK_STATUS).map(([key, val]) => (
                              <option key={key} value={key}>
                                {val.label}
                              </option>
                            ))}
                          </select>
                          <ArrowRight size={14} className="muted" />
                        </div>
                      </div>
                    </article>
                  );
                })}

                {colTasks.length === 0 && (
                  <div className="kanban-empty">
                    <ColIcon size={20} />
                    <span className="small">Belum ada tugas di kolom ini.</span>
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </div>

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
    </div>
  );
};
