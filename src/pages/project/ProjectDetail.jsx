import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  FolderKanban,
  Pencil,
  Users,
  CalendarDays,
  Clock,
  LayoutDashboard,
  SquareKanban,
  ListTodo,
  MessageSquare,
  AlertTriangle,
  CircleAlert,
} from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { Badge, ProgressBar, Avatar, EmptyState, Modal } from '../../components/ui';
import { ProjectForm } from '../../components/ProjectForm';
import { ProjectOverviewTab } from './ProjectOverviewTab';
import { ProjectBoardTab } from './ProjectBoardTab';
import { ProjectTasksTab } from './ProjectTasksTab';
import { ProjectMembersTab } from './ProjectMembersTab';
import { ProjectDiscussionTab } from './ProjectDiscussionTab';
import {
  PROJECT_STATUS,
  projectProgress,
  taskCounts,
  fmtDate,
  deadlineInfo,
  canManageProject,
  todayStr,
} from '../../utils/helpers';

const TABS = [
  { id: 'overview', label: 'Ringkasan', icon: LayoutDashboard },
  { id: 'board', label: 'Papan Tugas', icon: SquareKanban },
  { id: 'tasks', label: 'Daftar Tugas', icon: ListTodo },
  { id: 'members', label: 'Anggota', icon: Users },
  { id: 'discussion', label: 'Diskusi', icon: MessageSquare },
];

export const ProjectDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { state, currentUser, updateProject } = useApp();
  const [tab, setTab] = useState('overview');
  const [editOpen, setEditOpen] = useState(false);

  const project = state.projects.find((p) => p.id === id);

  if (!project) {
    return (
      <div className="card">
        <EmptyState
          icon={<CircleAlert size={26} />}
          title="Proyek tidak ditemukan"
          text="Proyek ini mungkin sudah dihapus atau tautannya tidak lagi berlaku."
          action={
            <button className="btn btn-primary" onClick={() => navigate('/projects')}>
              <ArrowLeft size={15} /> Kembali ke Daftar Proyek
            </button>
          }
        />
      </div>
    );
  }

  const tasksP = state.tasks.filter((t) => t.projectId === project.id);
  const counts = taskCounts(tasksP);
  const pct = projectProgress(tasksP);
  const owner = state.users.find((u) => u.id === project.ownerId);
  const canManage = canManageProject(currentUser, project);
  const info = deadlineInfo(project.deadline);
  const overdue =
    project.status !== 'completed' && project.deadline && project.deadline < todayStr();
  const discussionCount = (project.discussion || []).length;

  const tabCount = {
    tasks: counts.total,
    members: project.members.length,
    discussion: discussionCount,
  };

  return (
    <div className="col" style={{ gap: 20 }}>
      <div className="detail-top">
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/projects')}>
          <ArrowLeft size={15} /> Semua Proyek
        </button>
      </div>

      <section className="card project-hero">
        <div className="project-hero-main">
          <div className="row" style={{ gap: 12 }}>
            <span className="project-hero-icon">
              <FolderKanban size={24} />
            </span>
            <div style={{ minWidth: 0 }}>
              <div className="row" style={{ gap: 8 }}>
                <h2>{project.name}</h2>
                <Badge cls={PROJECT_STATUS[project.status].cls}>
                  {PROJECT_STATUS[project.status].label}
                </Badge>
              </div>
              <p className="muted" style={{ marginTop: 4 }}>
                {project.description || 'Belum ada deskripsi proyek.'}
              </p>
            </div>
          </div>

          <div className="project-hero-meta">
            <span className="meta-chip">
              {owner ? <Avatar name={owner.name} size="sm" /> : null}
              <span>
                <span className="muted">Ketua: </span>
                <b>{owner?.name || '-'}</b>
              </span>
            </span>
            <span className="meta-chip">
              <Users size={15} />
              <span>
                <b>{project.members.length}</b> anggota
              </span>
            </span>
            <span className="meta-chip">
              <CalendarDays size={15} />
              <span>
                <span className="muted">Mulai </span>
                <b>{fmtDate(project.startDate)}</b>
              </span>
            </span>
            <span className={`meta-chip ${overdue ? 'text-danger' : ''}`}>
              {overdue ? <AlertTriangle size={15} /> : <Clock size={15} />}
              <span>
                <span className="muted">Tenggat </span>
                <b>{fmtDate(project.deadline)}</b>
              </span>
              {overdue && info && <Badge cls="b-danger">{info.label}</Badge>}
            </span>
          </div>
        </div>

        <div className="project-hero-side">
          <div className="project-progress-box">
            <div className="spread">
              <span className="muted small">Progres Keseluruhan</span>
              <b className="project-progress-value">{pct}%</b>
            </div>
            <ProgressBar value={pct} label={`Progres proyek ${project.name}`} />
            <div className="muted small">
              {counts.done} dari {counts.total} tugas selesai
            </div>
          </div>
          {canManage && (
            <button className="btn btn-outline btn-sm" onClick={() => setEditOpen(true)}>
              <Pencil size={14} /> Edit Proyek
            </button>
          )}
        </div>
      </section>

      <div className="tabs" role="tablist" aria-label="Navigasi proyek">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              type="button"
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              className={`tab ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              <Icon size={16} />
              {t.label}
              {tabCount[t.id] !== undefined && (
                <span className="tab-count">{tabCount[t.id]}</span>
              )}
            </button>
          );
        })}
      </div>

      {tab === 'overview' && <ProjectOverviewTab project={project} counts={counts} pct={pct} />}
      {tab === 'board' && <ProjectBoardTab project={project} />}
      {tab === 'tasks' && <ProjectTasksTab project={project} />}
      {tab === 'members' && <ProjectMembersTab project={project} />}
      {tab === 'discussion' && <ProjectDiscussionTab project={project} />}

      {editOpen && canManage && (
        <ProjectForm
          initial={project}
          onCancel={() => setEditOpen(false)}
          onSubmit={(form) => {
            const err = updateProject(project.id, form);
            if (!err) setEditOpen(false);
          }}
        />
      )}
    </div>
  );
};
