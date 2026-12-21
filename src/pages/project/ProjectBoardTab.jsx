import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Paperclip, MessageSquare, GripVertical } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { Badge } from '../../components/ui';
import { PRIORITY, TASK_STATUS, fmtDate } from '../../utils/helpers';

const COLS = [
  { id: 'todo', label: 'To Do' },
  { id: 'inprogress', label: 'In Progress' },
  { id: 'done', label: 'Done' },
];

export const ProjectBoardTab = ({ project }) => {
  const { state, currentUser, updateTask } = useApp();
  const navigate = useNavigate();

  const tasks = state.tasks.filter((t) => t.projectId === project.id);
  const [dragId, setDragId] = useState(null);
  const canManage = currentUser?.role === 'lead';

  const onDrop = (e, status) => {
    e.preventDefault();
    if (dragId) updateTask(dragId, { status });
    setDragId(null);
  };

  return (
    <div>
      {canManage && <button className="btn btn-primary mb" onClick={() => navigate('/tasks/new')}><Plus size={16} /> Tambah Tugas</button>}
      <div className="kanban">
        {COLS.map((c) => (
          <div
            key={c.id}
            className="kanban-col"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => onDrop(e, c.id)}
          >
            <h4><span style={{ width: 10, height: 10, borderRadius: 5, background: '#D9A441', display: 'inline-block' }} /> {c.label} ({tasks.filter((t) => t.status === c.id).length})</h4>
            {tasks.filter((t) => t.status === c.id).map((t) => {
              const assignee = state.users.find((u) => u.id === t.assigneeId);
              return (
                <div
                  key={t.id}
                  className="kanban-card"
                  draggable
                  onDragStart={(e) => { e.dataTransfer.setData('text/plain', t.id); setDragId(t.id); }}
                  onDragEnd={() => setDragId(null)}
                  onClick={() => navigate('/tasks/' + t.id)}
                >
                  <div className="spread"><b>{t.title}</b><GripVertical size={14} /></div>
                  <p className="muted small">{t.description || '-'}</p>
                  <div className="row muted small" style={{ gap: 10 }}>
                    <span>{assignee?.name || '-'}</span>
                    <Badge cls={PRIORITY[t.priority].cls}>{PRIORITY[t.priority].label}</Badge>
                    <Badge cls={TASK_STATUS[t.status].cls}>{TASK_STATUS[t.status].label}</Badge>
                  </div>
                  <div className="row muted small" style={{ justifyContent: 'space-between' }}>
                    <span>Deadline: {fmtDate(t.deadline)}</span>
                    <span className="row" style={{ gap: 8 }}>
                      <MessageSquare size={13} /> {t.comments.length}
                      <Paperclip size={13} /> {t.attachments.length}
                    </span>
                  </div>
                </div>
              );
            })}
            {!tasks.filter((t) => t.status === c.id).length && <p className="muted small">Tidak ada tugas.</p>}
          </div>
        ))}
      </div>
    </div>
  );
};
