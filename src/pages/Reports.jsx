import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { FolderKanban, ListTodo, CheckCircle2, PlayCircle, Circle, Target } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { Card } from '../components/ui';
import { TASK_STATUS, taskCounts } from '../utils/helpers';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const COLORS = ['#5B1725', '#7B2638', '#E5B94B', '#D9A441'];

export const Reports = () => {
  const { state } = useApp();
  const navigate = useNavigate();

  const data = useMemo(() => {
    const tasks = state.tasks;
    const counts = taskCounts(tasks);
    return {
      totalProjects: state.projects.length,
      totalTasks: tasks.length,
      done: counts.done,
      inprogress: counts.inprogress,
      todo: counts.todo,
      pct: tasks.length ? Math.round((counts.done / tasks.length) * 100) : 0,
      perProject: state.projects.map((p) => {
        const tp = tasks.filter((t) => t.projectId === p.id);
        return { name: p.name, total: tp.length, done: tp.filter((t) => t.status === 'done').length };
      }),
      byStatus: Object.entries(TASK_STATUS).map(([k, v]) => ({ name: v.label, value: taskCounts(tasks)[k] })),
      byMember: state.users.map((u) => ({
        name: u.name,
        total: tasks.filter((t) => t.assigneeId === u.id).length,
      })).filter((x) => x.total > 0),
    };
  }, [state]);

  return (
    <div className="col" style={{ gap: 22 }}>
      <div>
        <h2>Laporan Progres</h2>
        <p className="muted">Ringkasan dan visualisasi progres proyek</p>
      </div>

      <div className="grid grid-3">
        <div className="card stat-card"><div className="stat-icon"><FolderKanban size={22} /></div><div><div className="stat-value">{data.totalProjects}</div><div className="stat-label">Total Proyek</div></div></div>
        <div className="card stat-card"><div className="stat-icon"><ListTodo size={22} /></div><div><div className="stat-value">{data.totalTasks}</div><div className="stat-label">Total Tugas</div></div></div>
        <div className="card stat-card"><div className="stat-icon"><CheckCircle2 size={22} /></div><div><div className="stat-value">{data.done}</div><div className="stat-label">Tugas Selesai</div></div></div>
        <div className="card stat-card"><div className="stat-icon"><PlayCircle size={22} /></div><div><div className="stat-value">{data.inprogress}</div><div className="stat-label">Tugas Berjalan</div></div></div>
        <div className="card stat-card"><div className="stat-icon"><Circle size={22} /></div><div><div className="stat-value">{data.todo}</div><div className="stat-label">Tugas Belum Dimulai</div></div></div>
        <div className="card stat-card"><div className="stat-icon"><Target size={22} /></div><div><div className="stat-value">{data.pct}%</div><div className="stat-label">Persentase Penyelesian</div></div></div>
      </div>

      <div className="grid grid-2">
        <Card title="Progres Tugas per Proyek" sub="Total dan selesai per proyek">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data.perProject}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8D3B0" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#7A5A60' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#7A5A60' }} />
              <Tooltip />
              <Bar dataKey="total" name="Total Tugas" fill="#D9A441" />
              <Bar dataKey="done" name="Tugas Selesai" radius={[6, 6, 0, 0]} fill="#5B1725" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card title="Diagram Status Tugas" sub="Distribusi tugas berdasarkan status">
          <PieChart>
            <Pie data={data.byStatus} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90}>
              {data.byStatus.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </Card>
        <Card title="Kontribusi Anggota" sub="Jumlah tugas per anggota">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data.byMember}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8D3B0" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#7A5A60' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#7A5A60' }} />
              <Tooltip />
              <Bar dataKey="total" name="Tugas" radius={[6, 6, 0, 0]} fill="#D9A441" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <Card title="Ringkasan Proyek">
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Proyek</th><th>Total Tugas</th><th>Selesai</th><th>Progress</th></tr></thead>
            <tbody>
              {data.perProject.map((p) => (
                <tr key={p.name} style={{ cursor: 'pointer' }} onClick={() => navigate('/projects')}>
                  <td><b>{p.name}</b></td>
                  <td>{p.total}</td>
                  <td>{p.done}</td>
                  <td style={{ minWidth: 160 }}>
                    <div className="spread small"><span className="muted">Progress</span><span>{p.total ? Math.round((p.done / p.total) * 100) : 0}%</span></div>
                    <div className="progress"><div className="progress-bar" style={{ width: `${p.total ? (p.done / p.total) * 100 : 0}%` }} /></div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
