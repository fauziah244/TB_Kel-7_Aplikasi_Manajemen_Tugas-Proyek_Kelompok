import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useApp } from '../../store/AppContext';
import { Card, Badge, ProgressBar, Avatar, Modal } from '../../components/ui';
import { ProjectForm } from '../../components/ProjectForm';
import { ProjectOverviewTab } from './ProjectOverviewTab';
import { ProjectBoardTab } from './ProjectBoardTab';
import { ProjectTasksTab } from './ProjectTasksTab';
import { ProjectMembersTab } from './ProjectMembersTab';
import { ProjectDiscussionTab } from './ProjectDiscussionTab';
import { PROJECT_STATUS, TASK_STATUS, PRIORITY, projectProgress, taskCounts, fmtDate } from '../../utils/helpers';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'board', label: 'Board Tugas' },
  { id: 'tasks', label: 'Daftar Tugas' },
  { id: 'members', label: 'Anggota' },
  { id: 'discussion', label: 'Diskusi' },
];

export const ProjectDetail = () => {
  const { id } = useParams();
  const { state, currentUser, updateProject } = useApp();
  const project = state.projects.find((p) => p.id === id);
  const [tab, setTab] = useState('overview');
  const [editOpen, setEditOpen] = useState(false);

  if (!project) return <div className="card">Proyek tidak ditemukan.</div>;
  const tasksP = state.tasks.filter((t) => t.projectId === project.id);
  const counts = taskCounts(tasksP);
  const pct = projectProgress(tasksP);
  const owner = state.users.find((u) => u.id === project.ownerId);
  const canManage = currentUser?.role === 'lead';

  return (
    <div className="col" style={{ gap: 20 }}>
      <div className="card">
        <div className="spread">
          <div>
            <div className="row"><h2>{project.name}</h2><Badge cls={PROJECT_STATUS[project.status].cls}>{PROJECT_STATUS[project.status].label}</Badge></div>
            <p className="muted mt">{project.description}</p>
            <div className="row mt" style={{ gap: 16 }}>
              <span className="muted small">Ketua: {owner?.name}</span>
              <span className="muted small">Mulai: {fmtDate(project.startDate)}</span>
              <span className="muted small">Deadline: {fmtDate(project.deadline)}</span>
              <span className="muted small">Anggota: {project.members.length}</span>
            </div>
          </div>
          <div style={{ minWidth: 180, flex: 1, maxWidth: 260 }}>
            <div className="spread small"><span className="muted">Progress Keseluruhan</span><span style={{ fontWeight: 700 }}>{pct}%</span></div>
            <ProgressBar value={pct} />
          </div>
        </div>
        <div className="row mt" style={{ justifyContent: 'flex-end' }}>
          {canManage && <button className="btn btn-outline btn-sm" onClick={() => setEditOpen(true)}>Edit Proyek</button>}
        </div>
      </div>

      <div className="tabs">
        {TABS.map((t) => (
          <button key={t.id} className={`tab ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>{t.label}</button>
        ))}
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
          onSubmit={(f) => { updateProject(project.id, f); setEditOpen(false); }}
        />
      )}
    </div>
  );
};
