import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  PlayCircle,
  ListTodo,
  AlertTriangle,
  Users,
  Activity,
  CalendarDays,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { Card, ProgressBar, Avatar, EmptyState } from '../../components/ui';
import {
  countOverdue,
  fmtDate,
  timeAgo,
  deadlineInfo,
  todayStr,
} from '../../utils/helpers';

export const ProjectOverviewTab = ({ project, counts, pct }) => {
  const { state, currentUser } = useApp();
  const navigate = useNavigate();
  const tasks = useMemo(
    () => state.tasks.filter((t) => t.projectId === project.id),
    [state.tasks, project.id]
  );
  const overdueCount = countOverdue(tasks);
  const activities = useMemo(
    () => state.activities.filter((a) => a.projectId === project.id).slice(0, 7),
    [state.activities, project.id]
  );
  const owner = state.users.find((u) => u.id === project.ownerId);
  const projectInfo = deadlineInfo(project.deadline);
  const projectOverdue =
    project.status !== 'completed' && project.deadline && project.deadline < todayStr();
  const isMember = project.members.includes(currentUser?.id);

  const stats = [
    {
      label: 'Total Tugas',
      value: counts.total,
      hint: `${counts.todo} belum dimulai`,
      icon: ListTodo,
      style: { background: 'rgba(91, 23, 37, 0.09)', color: '#5B1725' },
    },
    {
      label: 'Tugas Selesai',
      value: counts.done,
      hint: `${pct}% dari seluruh tugas`,
      icon: CheckCircle2,
      style: { background: 'rgba(31, 122, 85, 0.12)', color: '#1F7A55' },
    },
    {
      label: 'Sedang Dikerjakan',
      value: counts.inprogress,
      hint: 'Sedang berjalan saat ini',
      icon: PlayCircle,
      style: { background: 'rgba(217, 164, 65, 0.18)', color: '#9A6B12' },
    },
    {
      label: 'Tugas Terlambat',
      value: overdueCount,
      hint: overdueCount > 0 ? 'Perlu segera ditindaklanjuti' : 'Semua sesuai jadwal',
      icon: AlertTriangle,
      style: { background: 'rgba(179, 38, 30, 0.10)', color: '#B3261E' },
    },
  ];

  return (
    <div className="col" style={{ gap: 20 }}>
      <div className="grid grid-4">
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
        <Card title="Ringkasan & Kesehatan Proyek" sub="Kondisi proyek saat ini">
          <div className="col" style={{ gap: 14 }}>
            <div>
              <div className="spread small" style={{ marginBottom: 6 }}>
                <span className="muted">Progres keseluruhan</span>
                <b>{pct}%</b>
              </div>
              <ProgressBar value={pct} label={`Progres proyek ${project.name}`} />
            </div>

            {(overdueCount > 0 || projectOverdue) && project.status !== 'completed' ? (
              <div className="alert alert-warning">
                <AlertTriangle size={17} />
                <div>
                  {projectOverdue && (
                    <div>
                      Tenggat proyek sudah lewat
                      {projectInfo ? ` (${projectInfo.label.toLowerCase()})` : ''}.
                    </div>
                  )}
                  {overdueCount > 0 && (
                    <div>
                      Ada <b>{overdueCount} tugas</b> yang melewati tenggat dan perlu
                      segera ditindaklanjuti.
                    </div>
                  )}
                </div>
              </div>
            ) : project.status === 'completed' ? (
              <div className="alert alert-success">
                <ShieldCheck size={17} />
                <div>Proyek ini sudah ditandai selesai. Kerja bagus, tim!</div>
              </div>
            ) : (
              <div className="alert alert-success">
                <ShieldCheck size={17} />
                <div>Proyek berjalan sesuai jadwal. Tidak ada tugas yang terlambat.</div>
              </div>
            )}

            <div className="detail-meta-grid" style={{ marginTop: 0 }}>
              <div className="detail-meta-item">
                <span className="detail-meta-icon">
                  <CalendarDays size={16} />
                </span>
                <div>
                  <div className="detail-label">Tanggal Mulai</div>
                  <div>{fmtDate(project.startDate)}</div>
                </div>
              </div>
              <div className="detail-meta-item">
                <span className="detail-meta-icon">
                  <CalendarDays size={16} />
                </span>
                <div>
                  <div className="detail-label">Tenggat Proyek</div>
                  <div className={projectOverdue ? 'text-danger' : ''}>
                    {fmtDate(project.deadline)}
                    {project.status !== 'completed' && projectInfo
                      ? ` · ${projectInfo.label}`
                      : ''}
                  </div>
                </div>
              </div>
              <div className="detail-meta-item">
                <span className="detail-meta-icon">
                  {owner ? <Avatar name={owner.name} size="sm" /> : <Users size={16} />}
                </span>
                <div>
                  <div className="detail-label">Ketua Proyek</div>
                  <div>{owner?.name || '-'}</div>
                </div>
              </div>
              <div className="detail-meta-item">
                <span className="detail-meta-icon">
                  <Users size={16} />
                </span>
                <div>
                  <div className="detail-label">Anggota</div>
                  <div>{project.members.length} orang</div>
                </div>
              </div>
            </div>

            {!isMember && (
              <p className="muted small">
                Anda hanya dapat melihat proyek ini. Minta ketua proyek menambahkan
                Anda sebagai anggota untuk ikut mengerjakan tugas.
              </p>
            )}
          </div>
        </Card>

        <Card
          title="Aktivitas Proyek"
          sub="Perubahan terbaru yang terjadi di proyek ini"
        >
          {activities.length ? (
            <div className="activity-list">
              {activities.map((a) => {
                const u = state.users.find((x) => x.id === a.userId);
                const clickable = Boolean(a.taskId || a.projectId);
                return (
                  <button
                    type="button"
                    key={a.id}
                    className={`activity-item ${clickable ? 'clickable' : ''}`}
                    disabled={!clickable}
                    onClick={() => {
                      if (a.taskId) navigate(`/tasks/${a.taskId}`);
                      else if (a.projectId) navigate(`/projects/${a.projectId}`);
                    }}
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
              icon={<Activity size={24} />}
              title="Belum ada aktivitas"
              text="Aktivitas proyek akan tampil setelah ada tugas atau diskusi baru."
            />
          )}
        </Card>
      </div>
    </div>
  );
};
