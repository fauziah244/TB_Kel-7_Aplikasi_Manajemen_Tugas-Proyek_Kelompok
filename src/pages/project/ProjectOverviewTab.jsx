import React, { useMemo } from 'react';
import { useApp } from '../../store/AppContext';
import { Card, ProgressBar } from '../../components/ui';
import { projectProgress, taskCounts, timeAgo } from '../../utils/helpers';
import { CheckCircle2, PlayCircle, Circle, Users, ListTodo, Activity } from 'lucide-react';

export const ProjectOverviewTab = ({ project, counts, pct }) => {
  const { state } = useApp();
  const activities = useMemo(() => state.activities.slice(0, 6), [state.activities]);
  const IconTodo = <Circle size={18} />;
  return (
    <div className="col" style={{ gap: 20 }}>
      <div className="grid grid-4">
        <div className="card stat-card"><div className="stat-icon"><ListTodo size={22} /></div><div><div className="stat-value">{counts.total}</div><div className="stat-label">Total Tugas</div></div></div>
        <div className="card stat-card"><div className="stat-icon"><CheckCircle2 size={22} /></div><div><div className="stat-value">{counts.done}</div><div className="stat-label">Tugas Selesai</div></div></div>
        <div className="card stat-card"><div className="stat-icon"><PlayCircle size={22} /></div><div><div className="stat-value">{counts.inprogress}</div><div className="stat-label">Tugas Berjalan</div></div></div>
        <div className="card stat-card"><div className="stat-icon"><Circle size={22} /></div><div><div className="stat-value">{counts.todo}</div><div className="stat-label">Tugas Belum Dimulai</div></div></div>
      </div>
      <div className="grid grid-2">
        <Card title="Ringkasan Proyek" sub={project.name}>
          <div className="col" style={{ gap: 12 }}>
            <div><span className="muted">Progres keseluruhan:</span> <b>{pct}%</b></div>
            <ProgressBar value={pct} />
            <div className="row muted small" style={{ gap: 16 }}>
              <span className="row" style={{ gap: 6 }}><Users size={14} /> {project.members.length} anggota</span>
              <span className="row" style={{ gap: 6 }}><ListTodo size={14} /> {counts.total} tugas</span>
            </div>
          </div>
        </Card>
        <Card title="Aktivitas Terbaru">
          <div className="col" style={{ gap: 12 }}>
            {activities.map((a) => {
              const u = state.users.find((x) => x.id === a.userId);
              return (
                <div key={a.id} className="row" style={{ alignItems: 'flex-start' }}>
                  <div className="avatar sm">{u?.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</div>
                  <div><div style={{ fontSize: 14 }}>{a.text}</div><div className="muted small">{u?.name} · {timeAgo(a.createdAt)}</div></div>
                </div>
              );
            })}
            {!activities.length && <p className="muted">Belum ada aktivitas.</p>}
          </div>
        </Card>
      </div>
    </div>
  );
};
