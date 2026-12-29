import React, { useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Send,
  Trash2,
  Pencil,
  FolderKanban,
  CalendarDays,
  User,
  Flag,
  Clock,
  CheckCircle2,
  PlayCircle,
  Circle,
  CircleAlert,
  Upload,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { Avatar, Badge, Card, EmptyState, Modal, Alert } from '../components/ui';
import {
  PRIORITY,
  TASK_STATUS,
  fileValid,
  fileSize,
  timeAgo,
  fmtDate,
  fmtDateTime,
  deadlineInfo,
  fileIconLabel,
  isProjectMember,
  canEditTask,
  canDeleteTask,
} from '../utils/helpers';

const STATUS_ICONS = {
  todo: Circle,
  inprogress: PlayCircle,
  done: CheckCircle2,
};

const STATUS_DESCRIPTIONS = {
  todo: 'Tugas sudah direncanakan, tetapi belum mulai dikerjakan.',
  inprogress: 'Tugas sedang dikerjakan oleh penanggung jawab.',
  done: 'Tugas selesai dan dihitung pada progres proyek.',
};

export const TaskDetail = () => {
  const { id } = useParams();
  const {
    state,
    currentUser,
    updateTaskStatus,
    deleteTask,
    addComment,
    addAttachment,
    removeAttachment,
  } = useApp();
  const navigate = useNavigate();
  const [comment, setComment] = useState('');
  const [fileError, setFileError] = useState('');
  const [deleting, setDeleting] = useState(false);
  const fileRef = useRef(null);

  const task = state.tasks.find((t) => t.id === id);
  const project = task ? state.projects.find((p) => p.id === task.projectId) : null;

  if (!task || !project) {
    return (
      <div className="card">
        <EmptyState
          icon={<CircleAlert size={26} />}
          title="Tugas tidak ditemukan"
          text="Tugas ini mungkin sudah dihapus atau tautannya tidak lagi berlaku."
          action={
            <button className="btn btn-primary" onClick={() => navigate('/tasks')}>
              <ArrowLeft size={15} /> Kembali ke Daftar Tugas
            </button>
          }
        />
      </div>
    );
  }

  const assignee = state.users.find((u) => u.id === task.assigneeId);
  const creator = state.users.find((u) => u.id === task.creatorId);
  const canCollaborate = isProjectMember(currentUser, project);
  const canEdit = canEditTask(currentUser, task, project);
  const canDelete = canDeleteTask(currentUser, task, project);
  const info = deadlineInfo(task.deadline);
  const overdue = task.status !== 'done' && info?.tone === 'danger';

  const onFile = (e) => {
    setFileError('');
    const f = e.target.files[0];
    if (!f) return;
    if (!fileValid(f)) {
      setFileError(
        'Format file tidak didukung atau ukuran terlalu besar. Gunakan PDF, DOC, DOCX, PNG, JPG/JPEG, atau ZIP dengan ukuran maksimal 5 MB.'
      );
      e.target.value = '';
      return;
    }
    addAttachment(task.id, f);
    e.target.value = '';
  };

  const sendComment = (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    const ok = addComment(task.id, comment);
    if (ok) setComment('');
  };

  const confirmDelete = () => {
    const err = deleteTask(task.id);
    if (!err) {
      setDeleting(false);
      navigate('/tasks');
    } else {
      setDeleting(false);
    }
  };

  return (
    <div className="col" style={{ gap: 20 }}>
      <div className="detail-top">
        <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)}>
          <ArrowLeft size={15} /> Kembali
        </button>
        <button
          className="breadcrumb-link"
          onClick={() => navigate(`/projects/${project.id}`)}
        >
          <FolderKanban size={14} /> {project.name}
        </button>
      </div>

      <div className="card detail-header">
        <div className="detail-header-main">
          <div className="row" style={{ gap: 8 }}>
            <Badge cls={TASK_STATUS[task.status].cls}>
              {TASK_STATUS[task.status].label}
            </Badge>
            <Badge cls={PRIORITY[task.priority].cls}>
              <Flag size={12} /> Prioritas {PRIORITY[task.priority].label}
            </Badge>
            {overdue && (
              <Badge cls="b-danger">
                <CircleAlert size={12} /> {info.label}
              </Badge>
            )}
          </div>
          <h2 className="detail-title">{task.title}</h2>
          <p className="muted">
            Proyek <b>{project.name}</b> &middot; Ditugaskan kepada{' '}
            <b>{assignee?.name || 'belum ada penanggung jawab'}</b>
          </p>
        </div>
        {(canEdit || canDelete) && (
          <div className="page-actions">
            {canEdit && (
              <button
                className="btn btn-outline"
                onClick={() => navigate(`/tasks/${task.id}/edit`)}
              >
                <Pencil size={15} /> Edit Tugas
              </button>
            )}
            {canDelete && (
              <button className="btn btn-ghost text-danger" onClick={() => setDeleting(true)}>
                <Trash2 size={15} /> Hapus
              </button>
            )}
          </div>
        )}
      </div>

      <div className="detail-grid">
        <div className="col" style={{ gap: 20 }}>
          <Card title="Informasi Tugas" sub="Detail pekerjaan dan jadwalnya">
            <div className="detail-section">
              <div className="detail-label">Deskripsi</div>
              <p className={task.description ? 'detail-description' : 'muted'}>
                {task.description || 'Belum ada deskripsi untuk tugas ini.'}
              </p>
            </div>

            <div className="detail-meta-grid">
              <div className="detail-meta-item">
                <span className="detail-meta-icon">
                  <FolderKanban size={16} />
                </span>
                <div>
                  <div className="detail-label">Proyek</div>
                  <button
                    className="link-btn"
                    onClick={() => navigate(`/projects/${project.id}`)}
                  >
                    {project.name}
                  </button>
                </div>
              </div>

              <div className="detail-meta-item">
                <span className="detail-meta-icon">
                  <User size={16} />
                </span>
                <div>
                  <div className="detail-label">Penanggung Jawab</div>
                  {assignee ? (
                    <span className="table-user">
                      <Avatar name={assignee.name} size="sm" />
                      <span>{assignee.name}</span>
                    </span>
                  ) : (
                    <span className="text-danger">Belum ditugaskan</span>
                  )}
                </div>
              </div>

              <div className="detail-meta-item">
                <span className="detail-meta-icon">
                  <CalendarDays size={16} />
                </span>
                <div>
                  <div className="detail-label">Tanggal Mulai</div>
                  <div>{fmtDate(task.startDate)}</div>
                </div>
              </div>

              <div className="detail-meta-item">
                <span className="detail-meta-icon">
                  <Clock size={16} />
                </span>
                <div>
                  <div className="detail-label">Tenggat</div>
                  <div className={overdue ? 'text-danger' : ''}>{fmtDate(task.deadline)}</div>
                  {info && task.status !== 'done' && (
                    <span className={`deadline-note tone-${info.tone}`}>{info.label}</span>
                  )}
                </div>
              </div>

              <div className="detail-meta-item">
                <span className="detail-meta-icon">
                  <User size={16} />
                </span>
                <div>
                  <div className="detail-label">Dibuat Oleh</div>
                  <div>{creator?.name || '-'}</div>
                </div>
              </div>

              <div className="detail-meta-item">
                <span className="detail-meta-icon">
                  {task.status === 'done' ? <CheckCircle2 size={16} /> : <Circle size={16} />}
                </span>
                <div>
                  <div className="detail-label">
                    {task.status === 'done' ? 'Diselesaikan Pada' : 'Status Saat Ini'}
                  </div>
                  <div>
                    {task.status === 'done' && task.completedAt
                      ? fmtDateTime(task.completedAt)
                      : TASK_STATUS[task.status].label}
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <Card
            title="Lampiran File"
            sub={`${task.attachments.length} lampiran tersimpan`}
          >
            {task.attachments.length === 0 ? (
              <p className="muted" style={{ marginBottom: 12 }}>
                Belum ada lampiran pada tugas ini.
              </p>
            ) : (
              <div className="attach-list">
                {task.attachments.map((a) => (
                  <div key={a.id} className="attach-item">
                    <span className="file-badge">{fileIconLabel(a)}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="attach-name">{a.name}</div>
                      <div className="muted small">{fileSize(a.size)}</div>
                    </div>
                    {canCollaborate && (
                      <button
                        type="button"
                        className="icon-btn icon-btn-sm"
                        onClick={() => removeAttachment(task.id, a.id)}
                        aria-label={`Hapus lampiran ${a.name}`}
                        title="Hapus lampiran"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {canCollaborate ? (
              <>
                <button
                  type="button"
                  className="upload-zone"
                  onClick={() => fileRef.current?.click()}
                >
                  <Upload size={20} />
                  <span>
                    <b>Klik untuk mengunggah lampiran</b>
                    <span className="muted small">
                      PDF, DOC, DOCX, PNG, JPG/JPEG, atau ZIP &middot; maks. 5 MB
                    </span>
                  </span>
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.zip"
                  style={{ display: 'none' }}
                  onChange={onFile}
                />
                {fileError && (
                  <div style={{ marginTop: 12 }}>
                    <Alert tone="error">{fileError}</Alert>
                  </div>
                )}
              </>
            ) : (
              <Alert tone="info">
                Hanya anggota proyek yang dapat menambah atau menghapus lampiran.
              </Alert>
            )}
          </Card>
        </div>

        <div className="col" style={{ gap: 20 }}>
          <Card title="Status Pengerjaan" sub="Perbarui kemajuan tugas">
            <div className="status-actions">
              {Object.entries(TASK_STATUS).map(([key, val]) => {
                const Icon = STATUS_ICONS[key];
                const active = task.status === key;
                return (
                  <button
                    key={key}
                    type="button"
                    className={`status-action ${active ? 'active' : ''}`}
                    disabled={!canCollaborate || active}
                    onClick={() => updateTaskStatus(task.id, key)}
                  >
                    <span className="status-action-icon">
                      <Icon size={18} />
                    </span>
                    <span className="status-action-main">
                      <b>{val.label}</b>
                      <span className="small">{STATUS_DESCRIPTIONS[key]}</span>
                    </span>
                    {active && <span className="status-current">Saat ini</span>}
                  </button>
                );
              })}
            </div>
            {canCollaborate ? (
              <p className="hint" style={{ marginTop: 12 }}>
                Klik salah satu status untuk memperbarui. Perubahan tercatat di
                aktivitas tim.
              </p>
            ) : (
              <div style={{ marginTop: 12 }}>
                <Alert tone="info">
                  Hanya anggota proyek yang dapat memperbarui status tugas ini.
                </Alert>
              </div>
            )}
            {task.status === 'done' && task.completedAt && (
              <p className="muted small" style={{ marginTop: 10 }}>
                <CheckCircle2 size={13} style={{ verticalAlign: -2 }} /> Selesai pada{' '}
                {fmtDateTime(task.completedAt)}
              </p>
            )}
          </Card>

          <Card title="Diskusi Tugas" sub={`${task.comments.length} komentar`}>
            <div className="comment-list">
              {task.comments.map((c) => {
                const u = state.users.find((x) => x.id === c.userId);
                const isMe = c.userId === currentUser?.id;
                return (
                  <div key={c.id} className={`comment-item ${isMe ? 'mine' : ''}`}>
                    <Avatar name={u?.name || '?'} size="sm" />
                    <div className="comment-bubble">
                      <div className="spread" style={{ gap: 8 }}>
                        <b className="small">
                          {u?.name || 'Pengguna'}
                          {isMe ? ' (Anda)' : ''}
                        </b>
                        <span className="muted small">{timeAgo(c.createdAt)}</span>
                      </div>
                      <p>{c.text}</p>
                    </div>
                  </div>
                );
              })}
              {task.comments.length === 0 && (
                <p className="muted small" style={{ marginBottom: 12 }}>
                  Belum ada komentar. Mulai diskusi dengan tim Anda.
                </p>
              )}
            </div>

            {canCollaborate ? (
              <form onSubmit={sendComment} className="comment-form">
                <input
                  className="input"
                  placeholder="Tulis komentar atau pertanyaan..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  maxLength={500}
                  aria-label="Tulis komentar"
                />
                <button
                  className="btn btn-primary"
                  type="submit"
                  disabled={!comment.trim()}
                >
                  <Send size={15} /> Kirim
                </button>
              </form>
            ) : (
              <Alert tone="info">
                Hanya anggota proyek yang dapat mengirim komentar.
              </Alert>
            )}
          </Card>
        </div>
      </div>

      {deleting && (
        <Modal
          title="Hapus Tugas?"
          onClose={() => setDeleting(false)}
          footer={
            <>
              <button className="btn btn-outline" onClick={() => setDeleting(false)}>
                Batal
              </button>
              <button className="btn btn-danger" onClick={confirmDelete}>
                <Trash2 size={15} /> Ya, Hapus Tugas
              </button>
            </>
          }
        >
          <p>
            Tugas <b>{task.title}</b> beserta komentar dan lampirannya akan
            dihapus permanen dari proyek <b>{project.name}</b>.
          </p>
        </Modal>
      )}
    </div>
  );
};
