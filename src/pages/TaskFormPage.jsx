import React from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { TaskForm } from '../components/TaskForm';
import { EmptyState } from '../components/ui';
import { canEditTask, isProjectMember } from '../utils/helpers';

export const TaskFormPage = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { state, currentUser, addTask, updateTask } = useApp();

  const editing = id ? state.tasks.find((t) => t.id === id) : null;
  const project = editing
    ? state.projects.find((p) => p.id === editing.projectId)
    : null;

  if (id && !editing) {
    return (
      <div className="card">
        <EmptyState
          icon={<ShieldAlert size={26} />}
          title="Tugas tidak ditemukan"
          text="Tugas ini mungkin sudah dihapus atau tautannya tidak lagi berlaku."
          action={
            <button className="btn btn-primary" onClick={() => navigate('/tasks')}>
              <ArrowLeft size={15} /> Kembali ke Daftar Tugas
            </button>
          }
        />
      </div>
    );
  }

  if (editing && !canEditTask(currentUser, editing, project)) {
    return (
      <div className="card">
        <EmptyState
          icon={<ShieldAlert size={26} />}
          title="Anda tidak dapat mengedit tugas ini"
          text="Hanya ketua proyek atau pembuat tugas yang dapat mengubah detail tugas. Anda tetap dapat memperbarui status jika tergabung dalam proyek."
          action={
            <button className="btn btn-primary" onClick={() => navigate(`/tasks/${editing.id}`)}>
              <ArrowLeft size={15} /> Lihat Detail Tugas
            </button>
          }
        />
      </div>
    );
  }

  const handleSubmit = (form) => {
    if (editing) {
      const err = updateTask(editing.id, form);
      if (!err) navigate(`/tasks/${editing.id}`);
      return;
    }
    const created = addTask(form);
    if (created) navigate(`/tasks/${created.id}`);
  };

  return (
    <TaskForm
      variant="page"
      initial={editing || undefined}
      defaultProjectId={searchParams.get('project') || undefined}
      onSubmit={handleSubmit}
      onCancel={() => navigate(editing ? `/tasks/${editing.id}` : '/tasks')}
    />
  );
};
