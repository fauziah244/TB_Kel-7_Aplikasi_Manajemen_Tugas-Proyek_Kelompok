import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { Card, Badge } from '../components/ui';
import { PRIORITY, TASK_STATUS, fmtDate } from '../utils/helpers';

export const Tasks = () => {
  const { state } = useApp();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const list = useMemo(() => state.tasks.filter((t) => {
    if (q && !t.title.toLowerCase().includes(q.toLowerCase())) return false;
    if (statusFilter !== 'all' && t.status !== statusFilter) return false;
    return true;
  }), [state.tasks, q, statusFilter]);

  return (
    <div className="col" style={{ gap: 20 }}>
      <div>
        <h2>Semua Tugas</h2>
        <p className="muted">Lihat semua tugas tim</p>
      </div>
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
            <thead><tr><th>Nama Tugas</th><th>Proyek</th><th>Penanggung Jawab</th><th>Prioritas</th><th>Deadline</th><th>Status</th><th>Aksi</th></tr></thead>
            <tbody>
              {list.map((t) => (
                <tr key={t.id} style={{ cursor: 'pointer' }} onClick={() => navigate('/tasks/' + t.id)}>
                  <td><b>{t.title}</b></td>
                  <td>{state.projects.find((p) => p.id === t.projectId)?.name || '-'}</td>
                  <td>{state.users.find((u) => u.id === t.assigneeId)?.name || '-'}</td>
                  <td><Badge cls={PRIORITY[t.priority].cls}>{PRIORITY[t.priority].label}</Badge></td>
                  <td>{fmtDate(t.deadline)}</td>
                  <td><Badge cls={TASK_STATUS[t.status].cls}>{TASK_STATUS[t.status].label}</Badge></td>
                  <td><button className="btn btn-outline btn-sm" onClick={(e) => { e.stopPropagation(); navigate('/tasks/' + t.id); }}>Detail</button></td>
                </tr>
              ))}
              {!list.length && <tr><td colSpan={7} className="muted" style={{ textAlign: 'center' }}>Tidak ada tugas.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
