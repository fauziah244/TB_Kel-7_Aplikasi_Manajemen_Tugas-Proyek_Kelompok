import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FolderKanban,
  ListTodo,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  FolderOpen,
  CalendarDays,
  Plus,
  Sparkles,
  X,
  Clock,
  Users,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useApp } from '../store/AppContext';
import { Card, ProgressBar, Badge, Avatar, EmptyState } from '../components/ui';
import { GUIDE_STEPS } from '../components/Guide';
import {
  TASK_STATUS,
  PROJECT_STATUS,
  projectProgress,
  fmtDate,
  fmtDateLong,
  timeAgo,
  deadlineInfo,
  isOverdue,
  greeting,
  dateOnly,
  sortByDeadline,
  toDateStr,
  canCreateProject,
  canCreateTask,
  todayStr,
} from '../utils/helpers';

const FILTERS = [
  { id: '7', label: '7 Hari Terakhir' },
  { id: 'month', label: 'Bulan Ini' },
  { id: 'year', label: 'Tahun Ini' },
];

const completedDate = (task) =>
  dateOnly(task.completedAt || task.deadline || task.createdAt);

const buildChart = (tasks, filter) => {
  const done = tasks.filter((t) => t.status === 'done');
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const out = [];

  if (filter === '7') {
    for (let i = 6; i >= 0; i--) {
      const d = new Date(y, m, now.getDate() - i);
      const key = toDateStr(d);
      out.push({
        name: d.toLocaleDateString('id-ID', { weekday: 'short' }),
        full: d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
        value: done.filter((t) => completedDate(t) === key).length,
      });
    }
    return out;
  }

  if (filter === 'month') {
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    for (let start = 1; start <= daysInMonth; start += 7) {
      const end = Math.min(start + 6, daysInMonth);
      const value = done.filter((t) => {
        const key = completedDate(t);
        if (!key || !key.startsWith(`${y}-${String(m + 1).padStart(2, '0')}`)) return false;
        const day = Number(key.slice(8, 10));
        return day >= start && day <= end;
      }).length;
      out.push({
        name: `${start}–${end}`,
        full: `${start}–${end} ${now.toLocaleDateString('id-ID', { month: 'short' })}`,
        value,
      });
    }
    return out;
  }

  for (let month = 0; month < 12; month++) {
    const value = done.filter((t) => {
      const key = completedDate(t);
      if (!key) return false;
      return key.startsWith(`${y}-${String(month + 1).padStart(2, '0')}`);
    }).length;
    out.push({
      name: new Date(y, month, 1).toLocaleDateString('id-ID', { month: 'short' }),
      full: new Date(y, month, 1).toLocaleDateString('id-ID', {
        month: 'long',
        year: 'numeric',
      }),
      value,
    });
  }
  return out;
};

const STAT_STYLES = {
  maroon: { background: 'rgba(91, 23, 37, 0.09)', color: '#5B1725' },
  gold: { background: 'rgba(217, 164, 65, 0.18)', color: '#9A6B12' },
  green: { background: 'rgba(31, 122, 85, 0.12)', color: '#1F7A55' },
  red: { background: 'rgba(179, 38, 30, 0.10)', color: '#B3261E' },
};

export const Dashboard = () => {
  const { state, currentUser } = useApp();
  const navigate = useNavigate();
  const [filter, setFilter] = useState('7');

  const guideKey = `teamflow-guide-dismissed-${currentUser?.id || 'guest'}`;
  const [guideDismissed, setGuideDismissed] = useState(() => {
    try {
      return localStorage.getItem(guideKey) === '1';
    } catch (e) {
      return false;
    }
  });

  const dismissGuide = () => {
    setGuideDismissed(true);
    try {
      localStorage.setItem(guideKey, '1');
    } catch (e) {
      // abaikan
    }
  };

  const stats = useMemo(() => {
    const tasks = state.tasks;
    const done = tasks.filter((t) => t.status === 'done').length;
    const inprogress = tasks.filter((t) => t.status === 'inprogress').length;
    const overdue = tasks.filter((t) => isOverdue(t)).length;
    return {
      totalProjects: state.projects.length,
      activeProjects: state.projects.filter((p) => p.status === 'active').length,
      totalTasks: tasks.length,
      done,
      inprogress,
      open: tasks.length - done,
      overdue,
      pct: tasks.length ? Math.round((done / tasks.length) * 100) : 0,
    };
  }, [state.tasks, state.projects]);

  const deadlines = useMemo(
    () =>
      state.tasks
        .filter((t) => t.status !== 'done')
        .sort(sortByDeadline)
        .slice(0, 5),
    [state.tasks]
  );

  const projects = useMemo(
    () =>
      [...state.projects]
        .sort((a, b) => {
          const weight = { active: 0, onhold: 1, completed: 2 };
          const diff = (weight[a.status] ?? 3) - (weight[b.status] ?? 3);
          return diff !== 0 ? diff : sortByDeadline(a, b);
        })
        .slice(0, 4),
    [state.projects]
  );

  const activities = state.activities.slice(0, 6);
  const chart = useMemo(() => buildChart(state.tasks, filter), [state.tasks, filter]);
  const firstName = currentUser?.name?.split(' ')[0] || 'Pengguna';
  const canCreateAnyTask = state.projects.some((p) => canCreateTask(currentUser, p));
  const today = todayStr();

  // Jumlah proyek yang melibatkan pengguna saat ini (untuk sapaan).
  const myProjectCount = state.projects.filter((p) =>
    (p.members || []).includes(currentUser?.id) || p.ownerId === currentUser?.id
  ).length;

  return (
    <div className="col" style={{ gap: 22 }}>
      <div className="page-head">
        <div>
          <span className="eyebrow">{fmtDateLong(new Date())}</span>
          <h2>
            {greeting()}, {firstName}!
          </h2>
          <p className="muted">
            Berikut ringkasan proyek dan tugas tim Anda hari ini.
            {myProjectCount > 0
              ? ` Anda terlibat dalam ${myProjectCount} proyek.`
              : ' Saat ini Anda belum tergabung dalam proyek mana pun.'}
          </p>
        </div>
        <div className="page-actions">
          <button className="btn btn-outline" onClick={() => navigate('/calendar')}>
            <CalendarDays size={16} /> Lihat Kalender
          </button>
          {canCreateProject(currentUser) ? (
            <button className="btn btn-primary" onClick={() => navigate('/projects?new=1')}>
              <Plus size={16} /> Buat Proyek
            </button>
          ) : canCreateAnyTask ? (
            <button className="btn btn-primary" onClick={() => navigate('/tasks/new')}>
              <Plus size={16} /> Tambah Tugas
            </button>
          ) : null}
        </div>
      </div>

      {!guideDismissed && (
        <section className="card guide-card" aria-label="Panduan singkat">
          <div className="guide-card-head">
            <div className="row">
              <span className="guide-badge">
                <Sparkles size={17} />
              </span>
              <div>
                <b>Baru di TeamFlow?</b>
                <p className="muted small">
                  Ikuti empat langkah sederhana berikut untuk mulai mengelola proyek dan tugas.
                </p>
              </div>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={dismissGuide}>
              <X size={14} /> Sembunyikan
            </button>
          </div>
          <div className="guide-steps">
            {GUIDE_STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <div className="guide-step" key={step.title}>
                  <div className="guide-step-top">
                    <span className="guide-step-icon">
                      <Icon size={17} />
                    </span>
                    <span className="guide-step-number">{index + 1}</span>
                  </div>
                  <b>{step.title}</b>
                  <p className="muted small">{step.text}</p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <div className="grid grid-4">
        <button
          type="button"
          className="card stat-card stat-btn"
          onClick={() => navigate('/projects')}
        >
          <div className="stat-icon" style={STAT_STYLES.maroon}>
            <FolderKanban size={23} />
          </div>
          <div>
            <div className="stat-value">{stats.activeProjects}</div>
            <div className="stat-label">Proyek Aktif</div>
            <div className="stat-hint">dari {stats.totalProjects} proyek terdaftar</div>
          </div>
        </button>

        <button
          type="button"
          className="card stat-card stat-btn"
          onClick={() => navigate('/tasks')}
        >
          <div className="stat-icon" style={STAT_STYLES.gold}>
            <ListTodo size={23} />
          </div>
          <div>
            <div className="stat-value">{stats.open}</div>
            <div className="stat-label">Tugas Belum Selesai</div>
            <div className="stat-hint">{stats.inprogress} sedang dikerjakan</div>
          </div>
        </button>

        <button
          type="button"
          className="card stat-card stat-btn"
          onClick={() => navigate('/tasks?status=done')}
        >
          <div className="stat-icon" style={STAT_STYLES.green}>
            <CheckCircle2 size={23} />
          </div>
          <div>
            <div className="stat-value">{stats.done}</div>
            <div className="stat-label">Tugas Selesai</div>
            <div className="stat-hint">{stats.pct}% dari total tugas</div>
          </div>
        </button>

        <button
          type="button"
          className="card stat-card stat-btn"
          onClick={() => navigate('/tasks?overdue=1')}
        >
          <div className="stat-icon" style={STAT_STYLES.red}>
            <AlertTriangle size={23} />
          </div>
          <div>
            <div className="stat-value">{stats.overdue}</div>
            <div className="stat-label">Tugas Terlambat</div>
            <div className="stat-hint">
              {stats.overdue > 0 ? 'perlu segera ditindaklanjuti' : 'semua tugas sesuai jadwal'}
            </div>
          </div>
        </button>
      </div>

      <div className="grid grid-32">
        <Card
          title="Grafik Penyelesaian Tugas"
          sub="Jumlah tugas yang diselesaikan pada setiap periode"
          actions={
            <div className="segmented" role="group" aria-label="Pilih periode grafik">
              {FILTERS.map((f) => (
                <button
                  type="button"
                  key={f.id}
                  className={`chip ${f.id === filter ? 'active' : ''}`}
                  onClick={() => setFilter(f.id)}
                  aria-pressed={f.id === filter}
                >
                  {f.label}
                </button>
              ))}
            </div>
          }
        >
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chart} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E9DFD2" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: '#76656A' }}
                axisLine={{ stroke: '#E7DDD0' }}
                tickLine={false}
                interval={filter === 'year' ? 0 : 'preserveStartEnd'}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: '#76656A' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: 'rgba(217, 164, 65, 0.10)' }}
                formatter={(value) => [`${value} tugas`, 'Selesai']}
                labelFormatter={(_, payload) =>
                  payload?.[0]?.payload?.full || ''
                }
                contentStyle={{
                  borderRadius: 12,
                  border: '1px solid #E7DDD0',
                  boxShadow: '0 8px 24px rgba(45, 24, 29, 0.12)',
                  fontSize: 12,
                  fontFamily: 'inherit',
                }}
              />
              <Bar dataKey="value" name="Tugas selesai" radius={[6, 6, 0, 0]} fill="#D9A441" maxBarSize={44} />
            </BarChart>
          </ResponsiveContainer>
          <div className="chart-legend mt">
            <span>
              <span className="legend-dot" style={{ background: '#D9A441' }} />
              Tugas selesai
            </span>
            <span className="muted">
              {stats.done} dari {stats.totalTasks} tugas telah selesai
            </span>
          </div>
        </Card>

        <Card
          title="Tenggat Terdekat"
          sub="Tugas aktif yang perlu segera diselesaikan"
          actions={
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/tasks')}>
              Semua <ArrowRight size={14} />
            </button>
          }
        >
          {deadlines.length ? (
            <div className="deadline-list">
              {deadlines.map((t) => {
                const proj = state.projects.find((p) => p.id === t.projectId);
                const info = deadlineInfo(t.deadline);
                const overdue = isOverdue(t, today);
                return (
                  <button
                    type="button"
                    key={t.id}
                    className={`deadline-item ${overdue ? 'overdue' : ''}`}
                    onClick={() => navigate(`/tasks/${t.id}`)}
                  >
                    <span className="deadline-date">
                      <CalendarDays size={15} />
                      <span>{fmtDate(t.deadline)}</span>
                    </span>
                    <span className="deadline-main">
                      <b>{t.title}</b>
                      <span className="muted small">
                        {proj?.name || 'Tanpa proyek'}
                        {info ? ` · ${info.label}` : ''}
                      </span>
                    </span>
                    <Badge cls={TASK_STATUS[t.status].cls}>{TASK_STATUS[t.status].label}</Badge>
                  </button>
                );
              })}
            </div>
          ) : (
            <EmptyState
              compact
              icon={<CheckCircle2 size={24} />}
              title="Tidak ada tenggat mendesak"
              text="Semua tugas aktif sudah selesai. Kerja bagus!"
            />
          )}
        </Card>
      </div>

      <div className="grid grid-23">
        <Card
          title="Proyek Terdekat"
          sub="Proyek aktif dan yang tenggatnya paling dekat"
          actions={
            <button className="btn btn-outline btn-sm" onClick={() => navigate('/projects')}>
              Lihat Semua <ArrowRight size={14} />
            </button>
          }
        >
          {projects.length ? (
            <div className="project-list">
              {projects.map((p) => {
                const tasksP = state.tasks.filter((t) => t.projectId === p.id);
                const pct = projectProgress(tasksP);
                const owner = state.users.find((u) => u.id === p.ownerId);
                const info = deadlineInfo(p.deadline);
                const overdueProject =
                  p.status !== 'completed' && p.deadline && p.deadline < today;
                return (
                  <button
                    type="button"
                    key={p.id}
                    className="project-row"
                    onClick={() => navigate(`/projects/${p.id}`)}
                  >
                    <div className="project-row-main">
                      <div className="row" style={{ gap: 8 }}>
                        <span className="project-row-icon">
                          <FolderOpen size={16} />
                        </span>
                        <b>{p.name}</b>
                        <Badge cls={PROJECT_STATUS[p.status].cls}>
                          {PROJECT_STATUS[p.status].label}
                        </Badge>
                      </div>
                      <p className="muted small project-row-desc">
                        {p.description || 'Tanpa deskripsi'}
                      </p>
                      <div className="project-meta">
                        <span>
                          <Users size={13} /> {p.members.length} anggota
                        </span>
                        <span>Ketua: {owner?.name || '-'}</span>
                        <span>
                          <Clock size={13} /> {fmtDate(p.deadline)}
                          {info && p.status !== 'completed' ? ` · ${info.label}` : ''}
                        </span>
                      </div>
                    </div>
                    <div className="project-row-progress">
                      <div className="spread small">
                        <span className="muted">Progres</span>
                        <b>{pct}%</b>
                      </div>
                      <ProgressBar value={pct} />
                      <div className="muted small" style={{ textAlign: 'right' }}>
                        {tasksP.filter((t) => t.status === 'done').length}/{tasksP.length} tugas selesai
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <EmptyState
              compact
              icon={<FolderKanban size={24} />}
              title="Belum ada proyek"
              text="Buat proyek pertama Anda untuk mulai menambahkan tugas dan anggota."
            />
          )}
        </Card>

        <Card title="Aktivitas Terbaru" sub="Perubahan terakhir dari seluruh anggota tim">
          {activities.length ? (
            <div className="activity-list">
              {activities.map((a) => {
                const u = state.users.find((x) => x.id === a.userId);
                const clickable = a.taskId || a.projectId;
                return (
                  <button
                    type="button"
                    key={a.id}
                    className={`activity-item ${clickable ? 'clickable' : ''}`}
                    onClick={() => {
                      if (a.taskId) navigate(`/tasks/${a.taskId}`);
                      else if (a.projectId) navigate(`/projects/${a.projectId}`);
                    }}
                    disabled={!clickable}
                  >
                    <Avatar name={u?.name || '?'} size="sm" />
                    <span className="activity-main">
                      <span style={{ fontSize: 14 }}>
                        <b>{u?.name || 'Pengguna'}</b> {a.text}
                      </span>
                      <span className="muted small">{timeAgo(a.createdAt)}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <EmptyState
              compact
              icon={<Sparkles size={24} />}
              title="Belum ada aktivitas"
              text="Aktivitas tim akan muncul di sini setelah Anda mulai menggunakan aplikasi."
            />
          )}
        </Card>
      </div>
    </div>
  );
};
