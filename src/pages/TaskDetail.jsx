import React, { useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Send, Paperclip, Trash2, MessageSquare } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { Avatar, Badge } from '../components/ui';
import { PRIORITY, TASK_STATUS, fileValid, fileSize, timeAgo } from '../utils/helpers';

export const TaskDetail = () => {
  const { id } = useParams();
  const { state, currentUser, addComment, addAttachment, removeAttachment } = useApp();
  const navigate = useNavigate();
  const task = state.tasks.find((t) => t.id === id);
  const [comment, setComment] = useState('');
  const [fileError, setFileError] = useState('');
  const fileRef = useRef(null);

  if (!task) return <div className="card">Tugas tidak ditemukan.</div>;
  const project = state.projects.find((p) => p.id === task.projectId);
  const assignee = state.users.find((u) => u.id === task.assigneeId);
  const canComment = currentUser && (currentUser.role === 'lead' || task.assigneeId === currentUser.id || task.project.members.includes(currentUser.id));

  const onFile = (e) => {
    setFileError('');
    const f = e.target.files[0];
    if (!f) return;
    if (!fileValid(f)) { setFileError('Format file tidak didukung. Gunakan PDF, DOC, DOCX, PNG, JPG/JPEG, atau ZIP (maks. 5 MB).'); return; }
    addAttachment(task.id, f);
    e.target.value = '';
  };

  const sendComment = (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    addComment(task.id, comment);
    setComment('');
  };

  return (
    <div className="col" style={{ gap: 22 }}>
      <div className="spread">
        <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)}><ArrowLeft size={14} /> Kembali</button>
        <h2>{task.title}</h2>
        <Badge cls={PRIORITY[task.priority].cls}>{PRIORITY[task.priority].label}</Badge>
        <Badge cls={TASK_STATUS[task.status].cls}>{TASK_STATUS[task.status].label}</Badge>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <h3>Detail Tugas</h3>
          <div className="col mt" style={{ gap: 10 }}>
            <div><span className="muted">Deskripsi:</span> <span>{task.description || '-'}</span></div>
            <div><span className="muted">Proyek:</span> {project?.name || '-'}</div>
            <div><span className="muted">Penanggung jawab:</span> {assignee?.name || '-'}</div>
            <div><span className="muted">Prioritas:</span> {PRIORITY[task.priority].label}</div>
            <div><span className="muted">Deadline:</span> {task.deadline || '-'}</div>
            <div><span className="muted">Status pengerjaan:</span> {TASK_STATUS[task.status].label}</div>
          </div>
        </div>
        <div className="card">
          <h3>Lampiran File</h3>
          {task.attachments.length === 0 && <p className="muted">Belum ada lampiran.</p>}
          {task.attachments.map((a) => (
            <div key={a.id} className="attach-item">
              <Paperclip size={16} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>{a.name}</div>
                <div className="muted small">{fileSize(a.size)} · {a.type}</div>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => removeAttachment(task.id, a.id)}><Trash2 size={14} /></button>
            </div>
          ))}
          <div className="upload-zone mt" onClick={() => fileRef.current?.click()}>
            <Paperclip size={22} style={{ marginBottom: 6 }} />
            <div>Klik untuk mengunggah file (PDF, DOC, DOCX, PNG, JPG, ZIP — max 5 MB)</div>
            <input ref={fileRef} type="file" accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.zip" style={{ display: 'none' }} onChange={onFile} />
          </div>
          {fileError && <div className="form-error mt">{fileError}</div>}
        </div>
      </div>

      <div className="card">
        <h3>Diskusi Tugas</h3>
        <div className="col" style={{ gap: 14, maxHeight: 420, overflowY: 'auto' }}>
          {task.comments.map((c) => {
            const u = state.users.find((x) => x.id === c.userId);
            return (
              <div key={c.id} className="row" style={{ alignItems: 'flex-start' }}>
                <Avatar name={u?.name || '?'} />
                <div style={{ flex: 1 }}>
                  <div className="spread"><b>{u?.name || 'Pengguna'}</b><span className="muted small">{timeAgo(c.createdAt)}</span></div>
                  <p>{c.text}</p>
                </div>
              </div>
            );
          })}
          {!task.comments.length && <p className="muted">Belum ada komentar. Mulai diskusi!</p>}
        </div>
        {canComment ? (
          <form onSubmit={sendComment} className="row mt">
            <input className="input" placeholder="Tulis komentar..." value={comment} onChange={(e) => setComment(e.target.value)} />
            <button className="btn btn-primary" type="submit"><Send size={15} /> Kirim</button>
          </form>
        ) : <p className="muted mt">Anda tidak memiliki akses untuk mengirim komentar.</p>}
      </div>
    </div>
  );
};
