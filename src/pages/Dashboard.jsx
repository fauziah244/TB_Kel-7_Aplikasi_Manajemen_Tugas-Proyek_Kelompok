import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FolderKanban, ListTodo, CheckCircle2, Clock, CalendarDays, Activity, FolderOpen,
  ArrowRight, ListChecks, PlayCircle,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { Card, ProgressBar, Badge, Avatar } from '../components/ui';
import { TASK_STATUS, projectProgress, fmtDate, timeAgo } from '../utils/helpers';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const FILTERS = ['Minggu Ini', 'Bulan Ini', 'Tahun Ini'];

const buildChart = (tasks, filter) => {
  const now = new Date();
  const out = [];
  if (filter === 'Mingg') return out;
  if (filter === 'Bulan Ini') {
    const y = now.getFullYear(), m = now.getMonth();
    for (let d = 1; d <= new Date(y, m + 1, 0).getDate(); d++) {
      const key = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const value = tasks.filter((t) => t.status === 'done' && t.createdAt && t.createdAt.slice(0, 10) === key).length;
      out.push({ name: new Date(y, m, d).toLocaleDateString('id-ID', { day: '2-digit' }), value });
    }
  } else if (filter === 'Tahun Ini') {
    for (let d = 1; d <= 365; d++) {
      const dt = new Date(now.getFullYear(), 0, 1 + d);
      if (dt > now) break;
      if (dt.getDay() === 0 || dt.getDay() === 6) continue;
      const key = dt.toISOString().slice(0, 10);
      const value = tasks.filter((t) => t.status === 'done' && t.createdAt && t.createdAt.slice(0, 10) === key).length;
      out.push({ name: dt.toLocaleDateString('id-ID', { month: 'short', day: 'numeric' }), value });
    }
  } else {
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now); d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const value = tasks.filter((t) => t.status === 'done' && t.createdAt && t.createdAt.slice(0, 10) === key).length;
      out.push({ name: d.toLocaleDateString('id-ID', { weekday: 'short' }), value });
    }
  }
  return out;
};

export const Dashboard = () => {
  const { state, currentUser } = useApp();
  const navigate = useNavigate();
  const [filter, setFilter] = useState('Minggu Ini');

  const stats = useMemo(() => {
    const tasks = state.tasks;
    return {
      totalProjects: state.projects.length,
      totalTasks: tasks.length,
      done: tasks.filter((t) => t.status === 'done').length,
      open: tasks.filter((t) => t.status !== 'done').length,
    };
  }, [state]);

  const projects = useMemo(
    () => [...state.projects].sort((a, b) => (a.deadline || '').localeCompare(b.deadline || '')).slice(0, 4),
    [state.projects]
  );
  const activities = state.activities.slice(0, 5);
  const deadlines = state.tasks
    .filter((t) => t.status !== 'done')
    .sort((a, b) => (a.deadline || '9999').localeCompare(b.deadline || '9999'))
    .slice(0, 5);

  const chart = buildChart(state.tasks, filter);

  const userName = currentUser?.name || 'Pengguna';

  return (
    <div className="col" style={{ gap: 22 }}>
      <div className="spread">
        <div>
          <h2>Selamat Datang, {userName}!</h2>
          <p className="muted">Kelola proyek dan tugas tim Anda dengan lebih produktif hari ini.</p>
        </div>
        <div className="muted">{new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
      </div>

      <div className="grid grid-4">
        <div className="card stat-card">
          <div className="stat-icon"><FolderKanban size={24} /></div>
          <div><div className="stat-value">{stats.totalProjects}</div><div className="stat-label">Total Proyek</div></div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon"><ListTodo size={24} /></div>
          <div><div className="stat-value">{stats.totalTasks}</div><div className="stat-label">Total Tugas</div></div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon"><CheckCircle2 size={24} /></div>
          <div><div className="stat-value">{stats.done}</div><div className="stat-label">Tugas Selesai</div></div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon"><Clock size={24} /></div>
          <div><div className="stat-value">{stats.open}</div><div className="stat-label">Tugas Belum Selesai</div></div>
        </div>
      </div>

      <div className="grid grid-32">
        <Card
          title="Grafik Progres Proyek"
          sub="Tugas selesai per periode"
          actions={
            <div className="row">
              {FILTERS.map((f) => (
                <div key={f} className={`chip ${f === filter ? 'active' : ''}`} onClick={() => setFilter(f)}>{f}</div>
              ))}
            </div>
          }
        >
          {chart.length ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={chart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8D3B0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#7A5A60' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#7A5A60' }} />
                <Tooltip />
                <Bar dataKey="value" name="Tugas Selesai" radius={[6, 6, 0, 0]} fill="#D9A441" />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="muted">Belum ada data.</p>}
          <div className="chart-legend mt">
            <span><span className="legend-dot" style={{ background: '#D9A441' }} />Tugas Selesai</span>
            <span className="muted">Total tugas: {stats.totalTasks}</span>
          </div>
        </Card>

        <Card title="Deadline Terdekat" sub="Tugas dengan tenggat waktu terdekat">
          <div className="col" style={{ gap: 12 }}>
            {deadlines.map((t) => {
              const proj = state.projects.find((p) => p.id === t.projectId);
              return (
                <div key={t.id} className="spread" style={{ padding: '10px 12px', border: '1px solid var(--line)', borderRadius: 12, background: '#fff' }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>{t.title}</div>
                    <div className="muted small">{proj?.name || '-'} · {fmtDate(t.deadline)}</div>
                  </div>
                  <Badge cls={TASK_STATUS[t.status].cls}>{TASK_STATUS[t.status].label}</Badge>
                </div>
              );
            })}
            {!deadlines.length && <p className="muted">Tidak ada tugas aktif.</p>}
          </div>
        </Card>
      </div>

      <div className="grid grid-23">
        <Card
          title="Proyek Terbaru"
          sub="Proyek dengan tenggat waktu terdekat"
          actions={<button className="btn btn-outline btn-sm" onClick={() => navigate('/projects')}>Lihat Semua <ArrowRight size={14} /></button>}
        >
          <div className="col" style={{ gap: 12 }}>
            {projects.map((p) => {
              const tasksP = state.tasks.filter((t) => t.projectId === p.id);
              const pct = projectProgress(tasksP);
              return (
                <div key={p.id} className="spread" style={{ padding: '14px', border: '1px solid var(--line)', borderRadius: 12, background: '#fff' }}>
                  <div>
                    <div className="row"><FolderOpen size={16} /> <b>{p.name}</b></div>
                    <div className="muted small">{p.description}</div>
                    <div className="row mt" style={{ gap: 14 }}>
                      <span className="muted small">Ketua: {state.users.find((u) => u.id === p.ownerId)?.name}</span>
                      <span className="muted small">Anggota: {p.members.length}</span>
                      <span className="muted small">Deadline: {fmtDate(p.deadline)}</span>
                    </div>
                  </div>
                  <div style={{ minWidth: 150 }}>
                    <div className="spread"><span className="muted small">Progress</span><span className="small" style={{ fontWeight: 700 }}>{pct}%</span></div>
                    <ProgressBar value={pct} />
                    <div className="mt"><Badge cls="b-cream">{tasksP.length} tugas</Badge></div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card title="Aktivitas Terbaru" sub="Riwayat aktivitas anggota tim">
          <div className="col" style={{ gap: 14 }}>
            {activities.map((a) => {
              const u = state.users.find((x) => x.id === a.userId);
              return (
                <div key={a.id} className="row" style={{ alignItems: 'flex-start' }}>
                  <Avatar name={u?.name || '?'} />
                  <div>
                    <div style={{ fontSize: 14 }}>{a.text}</div>
                    <div className="muted small">{u?.name} · {timeAgo(a.createdAt)}</div>
                  </div>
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
