import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Pencil, Trash2 } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { Card, Badge, Modal } from '../../components/ui';
import { TaskForm } from '../../components/TaskForm';
import { PRIORITY, TASK_STATUS, fmtDate } from '../../utils/helpers';

export const ProjectTasksTab = ({ project }) => {
  const { state, currentUser, deleteTask, updateTask } = useApp();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const canManage = currentUser?.role === 'lead';

  const list = useMemo(() => state.tasks.filter((t) => t.projectId === project.id).filter((t) => {
    if (q && !t.title.toLowerCase().includes(q.toLowerCase())) return false;
    if (statusFilter !== 'all' && t.status !== statusFilter) return false;
    return true;
  }), [state.tasks, project.id, q, statusFilter]);

  return (
    <div>
      <div className="filter-bar">
        <div className="topbar-search" style={{ maxWidth: 320 }}>
          <Search size={16} />
          <input className="input" style={{ paddingLeft: 34 }} placeholder="Cari tugas..." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="select" style={{ width: 'auto' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">Semua Status</option>
          {Object.entries(TASK_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>
      <Card>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Nama Tugas</th><th>Penanggung Jawab</th><th>Prioritas</th><th>Deadline</th><th>Status</th><th>Aksi</th></tr></thead>
            <tbody>
              {list.map((t) => {
                const a = state.users.find((u) => u.id === t.assigneeId);
                return (
                  <tr key={t.id}>
                    <td><b>{t.title}</b></td>
                    <td>{a?.name || '-'}</td>
                    <td><Badge cls={PRIORITY[t.priority].cls}>{PRIORITY[t.priority].label}</Badge></td>
                    <td>{fmtDate(t.deadline)}</td>
                    <td><Badge cls={TASK_STATUS[t.status].cls}>{TASK_STATUS[t.status].label}</Badge></td>
                    <td>
                      <div className="row" style={{ gap: 4 }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/tasks/' + t.id)}>Lihat</button>
                        {canManage && <>
                          <button className="btn btn-ghost btn-sm" onClick={() => setEditing(t)}><Pencil size={14} /></button>
                          <button className="btn btn-danger btn-sm" onClick={() => setDeleting(t)}><Trash2 size={14} /></button>
                        </>}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {!list.length && <tr><td colSpan={6} className="muted" style={{ textAlign: 'center' }}>Tidak ada tugas.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
      {editing && <TaskForm initial={editing} onCancel={() => setEditing(null)} onSubmit={(f) => { updateTask(editing.id, f); setEditing(null); }} />}
      {deleting && (
        <Modal title="Hapus Tugas" onClose={() => setDeleting(null)}
          footer={<><button className="btn btn-outline" onClick={() => setDeleting(null)}>Batal</button><button className="btn btn-danger" onClick={() => { deleteTask(deleting.id); setDeleting(null); }}>Hapus</button></>}>
          <p>Hapus tugas <b>{deleting.title}</b>?</p>
        </Modal>
      )}
    </div>
  );
};
