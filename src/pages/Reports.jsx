import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FolderKanban,
  ListTodo,
  CheckCircle2,
  PlayCircle,
  Circle,
  Target,
  Download,
  Printer,
  AlertTriangle,
  TrendingUp,
  CalendarDays,
  Users,
  Lightbulb,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { useApp } from '../store/AppContext';
import { Card, Badge, ProgressBar, EmptyState } from '../components/ui';
import {
  PROJECT_STATUS,
  PRIORITY,
  TASK_STATUS,
  taskCounts,
  projectProgress,
  countOverdue,
  isOverdue,
  fmtDate,
  deadlineInfo,
  sortByDeadline,
  todayStr,
} from '../utils/helpers';

const STATUS_COLORS = {
  todo: '#D8C7B2',
  inprogress: '#D9A441',
  done: '#1F7A55',
};

const STAT_STYLES = {
  maroon: { background: 'rgba(91, 23, 37, 0.09)', color: '#5B1725' },
  gold: { background: 'rgba(217, 164, 65, 0.18)', color: '#9A6B12' },
  green: { background: 'rgba(31, 122, 85, 0.12)', color: '#1F7A55' },
  red: { background: 'rgba(179, 38, 30, 0.10)', color: '#B3261E' },
  neutral: { background: 'rgba(118, 101, 106, 0.12)', color: '#5F5055' },
};

const tooltipStyle = {
  borderRadius: 12,
  border: '1px solid #E7DDD0',
  boxShadow: '0 8px 24px rgba(45, 24, 29, 0.12)',
  fontSize: 12,
  fontFamily: 'inherit',
};

const csvCell = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;

export const Reports = () => {
  const { state } = useApp();
  const navigate = useNavigate();
  const today = todayStr();

  const data = useMemo(() => {
    const tasks = state.tasks;
    const counts = taskCounts(tasks);
    const perProject = state.projects.map((p) => {
      const tp = tasks.filter((t) => t.projectId === p.id);
      const c = taskCounts(tp);
      const owner = state.users.find((u) => u.id === p.ownerId);
      return {
        id: p.id,
        name: p.name,
        shortName: p.name.length > 24 ? `${p.name.slice(0, 23)}…` : p.name,
        owner: owner?.name || '-',
        deadline: p.deadline,
        projectStatus: p.status,
        total: c.total,
        done: c.done,
        inprogress: c.inprogress,
        todo: c.todo,
        overdue: countOverdue(tp),
        pct: projectProgress(tp),
      };
    });

    const byStatus = Object.entries(TASK_STATUS).map(([key, val]) => ({
      key,
      name: val.label,
      value: counts[key],
    }));

    const byMember = state.users
      .map((u) => {
        const ut = tasks.filter((t) => t.assigneeId === u.id);
        return {
          id: u.id,
          name: u.name,
          shortName: u.name.length > 20 ? `${u.name.slice(0, 19)}…` : u.name,
          total: ut.length,
          done: ut.filter((t) => t.status === 'done').length,
          inprogress: ut.filter((t) => t.status === 'inprogress').length,
        };
      })
      .filter((x) => x.total > 0)
      .sort((a, b) => b.total - a.total);

    return {
      totalProjects: state.projects.length,
      activeProjects: state.projects.filter((p) => p.status === 'active').length,
      totalTasks: tasks.length,
      done: counts.done,
      inprogress: counts.inprogress,
      todo: counts.todo,
      overdue: countOverdue(tasks),
      pct: tasks.length ? Math.round((counts.done / tasks.length) * 100) : 0,
      perProject,
      byStatus,
      byMember,
    };
  }, [state.tasks, state.projects, state.users]);

  const insights = useMemo(() => {
    const overdueTasks = state.tasks
      .filter((t) => isOverdue(t, today))
      .sort(sortByDeadline);
    const nextProject = state.projects
      .filter((p) => p.status !== 'completed' && p.deadline)
      .sort(sortByDeadline)[0];
    const topMember = [...data.byMember].sort((a, b) => b.total - a.total)[0];
    const avgPct = data.perProject.length
      ? Math.round(
          data.perProject.reduce((sum, p) => sum + p.pct, 0) / data.perProject.length
        )
      : 0;
    return { overdueTasks, nextProject, topMember, avgPct };
  }, [state.tasks, state.projects, data.byMember, data.perProject, today]);

  const exportCsv = () => {
    const header = [
      'Proyek',
      'Tugas',
      'Penanggung Jawab',
      'Prioritas',
      'Status',
      'Tanggal Mulai',
      'Tenggat',
      'Selesai Pada',
      'Terlambat',
    ];
    const rows = state.tasks.map((t) => {
      const p = state.projects.find((x) => x.id === t.projectId);
      const u = state.users.find((x) => x.id === t.assigneeId);
      return [
        p?.name || '-',
        t.title,
        u?.name || 'Belum ditugaskan',
        PRIORITY[t.priority]?.label || t.priority,
        TASK_STATUS[t.status]?.label || t.status,
        t.startDate || '-',
        t.deadline || '-',
        t.completedAt ? new Date(t.completedAt).toLocaleDateString('id-ID') : '-',
        isOverdue(t, today) ? 'Ya' : 'Tidak',
      ];
    });
    const csv = [header, ...rows].map((row) => row.map(csvCell).join(';')).join('\r\n');
    const blob = new Blob([`\ufeff${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `laporan-teamflow-${today}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const stats = [
    {
      label: 'Total Proyek',
      value: data.totalProjects,
      hint: `${data.activeProjects} proyek aktif`,
      icon: FolderKanban,
      style: STAT_STYLES.maroon,
    },
    {
      label: 'Total Tugas',
      value: data.totalTasks,
      hint: 'Seluruh tugas di semua proyek',
      icon: ListTodo,
      style: STAT_STYLES.gold,
    },
    {
      label: 'Tugas Selesai',
      value: data.done,
      hint: `${data.pct}% dari total tugas`,
      icon: CheckCircle2,
      style: STAT_STYLES.green,
    },
    {
      label: 'Sedang Dikerjakan',
      value: data.inprogress,
      hint: 'Tugas yang sedang berjalan',
      icon: PlayCircle,
      style: STAT_STYLES.gold,
    },
    {
      label: 'Belum Dimulai',
      value: data.todo,
      hint: `${data.overdue} di antaranya terlambat`,
      icon: Circle,
      style: STAT_STYLES.neutral,
    },
    {
      label: 'Persentase Penyelesaian',
      value: `${data.pct}%`,
      hint: 'Rasio tugas selesai terhadap total',
      icon: Target,
      style: STAT_STYLES.red,
    },
  ];

  const nextInfo = insights.nextProject
    ? deadlineInfo(insights.nextProject.deadline)
    : null;

  return (
    <div className="col report-page" style={{ gap: 22 }}>
      <div className="page-head">
        <div>
          <span className="eyebrow">Tim &amp; Analitik</span>
          <h2>Laporan Progres</h2>
          <p className="muted">
            Ringkasan visual progres proyek dan kontribusi anggota. Unduh laporan
            untuk dibagikan atau dicetak.
          </p>
        </div>
        <div className="page-actions no-print">
          <button className="btn btn-outline" onClick={() => window.print()}>
            <Printer size={16} /> Cetak
          </button>
          <button className="btn btn-primary" onClick={exportCsv}>
            <Download size={16} /> Unduh CSV
          </button>
        </div>
      </div>

      <div className="print-only print-head">
        <h2>Laporan Progres TeamFlow</h2>
        <p>Dibuat pada {fmtDate(today)}</p>
      </div>

      <div className="grid grid-3">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div className="card stat-card" key={s.label}>
              <div className="stat-icon" style={s.style}>
                <Icon size={22} />
              </div>
              <div>
                <div className="stat-value">{s.value}</div>
                <div className="stat-label">{s.label}</div>
                <div className="stat-hint">{s.hint}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-2">
        <Card title="Progres Tugas per Proyek" sub="Bandingkan total tugas dengan yang sudah selesai">
          {data.perProject.length ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={data.perProject}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 4, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E9DFD2" horizontal={false} />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#76656A' }}
                  axisLine={{ stroke: '#E7DDD0' }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="shortName"
                  width={150}
                  tick={{ fontSize: 11, fill: '#5F5055' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(217, 164, 65, 0.08)' }}
                  labelFormatter={(_, payload) => payload?.[0]?.payload?.name || ''}
                  contentStyle={tooltipStyle}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="total" name="Total tugas" fill="#E3D2B9" radius={[0, 6, 6, 0]} barSize={9} />
                <Bar dataKey="done" name="Selesai" fill="#5B1725" radius={[0, 6, 6, 0]} barSize={9} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState compact icon={<FolderKanban size={24} />} title="Belum ada proyek" text="Tambahkan proyek untuk melihat grafik progres." />
          )}
        </Card>

        <Card title="Kontribusi Anggota" sub="Jumlah tugas yang ditugaskan kepada setiap anggota">
          {data.byMember.length ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={data.byMember}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 4, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E9DFD2" horizontal={false} />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#76656A' }}
                  axisLine={{ stroke: '#E7DDD0' }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="shortName"
                  width={100}
                  tick={{ fontSize: 11, fill: '#5F5055' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(217, 164, 65, 0.08)' }}
                  labelFormatter={(_, payload) => payload?.[0]?.payload?.name || ''}
                  contentStyle={tooltipStyle}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="total" name="Total tugas" fill="#D9A441" radius={[0, 6, 6, 0]} barSize={9} />
                <Bar dataKey="done" name="Selesai" fill="#1F7A55" radius={[0, 6, 6, 0]} barSize={9} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState compact icon={<Users size={24} />} title="Belum ada tugas anggota" text="Tugaskan pekerjaan kepada anggota untuk melihat kontribusinya." />
          )}
        </Card>
      </div>

      <div className="grid grid-23">
        <Card title="Distribusi Status Tugas" sub="Perbandingan jumlah tugas berdasarkan status">
          {data.totalTasks > 0 ? (
            <ResponsiveContainer width="100%" height={290}>
              <PieChart>
                <Pie
                  data={data.byStatus}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="46%"
                  innerRadius={58}
                  outerRadius={90}
                  paddingAngle={3}
                >
                  {data.byStatus.map((entry) => (
                    <Cell key={entry.key} fill={STATUS_COLORS[entry.key]} stroke="#fff" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [`${value} tugas`, 'Jumlah']}
                  contentStyle={tooltipStyle}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState compact icon={<ListTodo size={24} />} title="Belum ada tugas" text="Grafik akan muncul setelah tugas ditambahkan." />
          )}
        </Card>

        <Card title="Ringkasan Cepat" sub="Hal yang perlu diperhatikan dari data saat ini">
          <div className="insight-list">
            <div className={`insight-item ${insights.overdueTasks.length ? 'danger' : 'success'}`}>
              <span className="insight-icon">
                {insights.overdueTasks.length ? <AlertTriangle size={17} /> : <CheckCircle2 size={17} />}
              </span>
              <div>
                <b className="small">
                  {insights.overdueTasks.length
                    ? `${insights.overdueTasks.length} tugas melewati tenggat`
                    : 'Tidak ada tugas yang terlambat'}
                </b>
                <p className="muted small">
                  {insights.overdueTasks.length
                    ? insights.overdueTasks
                        .slice(0, 3)
                        .map((t) => t.title)
                        .join(', ')
                    : 'Semua tugas aktif masih dalam jadwal.'}
                </p>
              </div>
            </div>

            <div className="insight-item">
              <span className="insight-icon">
                <CalendarDays size={17} />
              </span>
              <div>
                <b className="small">
                  {insights.nextProject
                    ? `Tenggat terdekat: ${insights.nextProject.name}`
                    : 'Belum ada proyek aktif'}
                </b>
                <p className="muted small">
                  {insights.nextProject
                    ? `${fmtDate(insights.nextProject.deadline)}${
                        nextInfo ? ` · ${nextInfo.label}` : ''
                      }`
                    : 'Buat proyek untuk mulai memantau tenggat.'}
                </p>
              </div>
            </div>

            <div className="insight-item">
              <span className="insight-icon">
                <Users size={17} />
              </span>
              <div>
                <b className="small">
                  {insights.topMember
                    ? `Beban tugas terbanyak: ${insights.topMember.name}`
                    : 'Belum ada pembagian tugas'}
                </b>
                <p className="muted small">
                  {insights.topMember
                    ? `${insights.topMember.total} tugas, ${insights.topMember.done} selesai`
                    : 'Tugaskan pekerjaan kepada anggota tim.'}
                </p>
              </div>
            </div>

            <div className="insight-item">
              <span className="insight-icon">
                <TrendingUp size={17} />
              </span>
              <div>
                <b className="small">Rata-rata progres proyek: {insights.avgPct}%</b>
                <p className="muted small">
                  Dihitung dari persentase tugas selesai di setiap proyek.
                </p>
              </div>
            </div>
          </div>
          <div className="alert alert-info" style={{ marginTop: 14 }}>
            <Lightbulb size={17} />
            <div>
              Gunakan tombol <b>Unduh CSV</b> untuk mengolah laporan di Excel atau
              Google Sheets, dan tombol <b>Cetak</b> untuk versi PDF.
            </div>
          </div>
        </Card>
      </div>

      <Card title="Ringkasan Proyek" sub="Tabel rinci progres setiap proyek">
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Proyek</th>
                <th>Status</th>
                <th>Ketua</th>
                <th>Total Tugas</th>
                <th>Selesai</th>
                <th>Terlambat</th>
                <th>Progres</th>
              </tr>
            </thead>
            <tbody>
              {data.perProject.map((p) => (
                <tr
                  key={p.id}
                  className="clickable-row"
                  onClick={() => navigate(`/projects/${p.id}`)}
                >
                  <td>
                    <div className="task-title-cell">
                      <b>{p.name}</b>
                      <span className="muted small">Tenggat {fmtDate(p.deadline)}</span>
                    </div>
                  </td>
                  <td>
                    <Badge cls={PROJECT_STATUS[p.projectStatus].cls}>
                      {PROJECT_STATUS[p.projectStatus].label}
                    </Badge>
                  </td>
                  <td>{p.owner}</td>
                  <td>{p.total}</td>
                  <td>{p.done}</td>
                  <td className={p.overdue > 0 ? 'text-danger' : 'muted'}>
                    {p.overdue}
                  </td>
                  <td style={{ minWidth: 170 }}>
                    <div className="spread small" style={{ marginBottom: 4 }}>
                      <span className="muted">Progres</span>
                      <b>{p.pct}%</b>
                    </div>
                    <ProgressBar value={p.pct} label={`Progres ${p.name}`} />
                  </td>
                </tr>
              ))}
              {!data.perProject.length && (
                <tr>
                  <td colSpan={7}>
                    <EmptyState compact icon={<FolderKanban size={24} />} title="Belum ada proyek" text="Data proyek akan muncul di sini." />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
