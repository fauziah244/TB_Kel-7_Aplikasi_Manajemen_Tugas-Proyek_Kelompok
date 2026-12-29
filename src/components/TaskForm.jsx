import React, { useId, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ListChecks, Save } from 'lucide-react';
import { Modal, Field, Alert, EmptyState } from './ui';
import { useApp } from '../store/AppContext';
import {
  PRIORITY,
  TASK_STATUS,
  canCreateTask,
  projectMemberIds,
  todayStr,
  dateOffset,
  fmtDate,
} from '../utils/helpers';

const STATUS_HELP = {
  todo: 'Belum mulai dikerjakan.',
  inprogress: 'Sedang dikerjakan.',
  done: 'Sudah selesai dan dihitung pada progres.',
};

export const TaskForm = ({
  initial,
  defaultProjectId,
  onSubmit,
  onCancel,
  variant = 'modal',
}) => {
  const { state, currentUser } = useApp();
  const navigate = useNavigate();
  const editing = Boolean(initial);
  const rawId = useId();
  const formId = `task-form-${rawId.replace(/[^a-zA-Z0-9]/g, '')}`;

  const availableProjects = useMemo(
    () =>
      state.projects.filter(
        (p) =>
          canCreateTask(currentUser, p) ||
          (editing && p.id === initial.projectId)
      ),
    [state.projects, currentUser, editing, initial]
  );

  const initialProjectId = editing
    ? initial.projectId
    : availableProjects.some((p) => p.id === defaultProjectId)
      ? defaultProjectId
      : availableProjects[0]?.id || '';

  const getMemberIds = (projectId) => {
    const project = state.projects.find((p) => p.id === projectId);
    const ids = projectMemberIds(project);
    if (
      editing &&
      initial.projectId === projectId &&
      initial.assigneeId &&
      !ids.includes(initial.assigneeId)
    ) {
      ids.push(initial.assigneeId);
    }
    return ids;
  };

  const initialAssignees = getMemberIds(initialProjectId);
  const defaultAssignee = editing
    ? initial.assigneeId || ''
    : initialAssignees.includes(currentUser?.id)
      ? currentUser.id
      : '';

  const [form, setForm] = useState({
    title: initial?.title || '',
    description: initial?.description || '',
    projectId: initialProjectId,
    assigneeId: defaultAssignee,
    startDate: initial?.startDate || todayStr(),
    deadline: initial?.deadline || dateOffset(7),
    priority: initial?.priority || 'medium',
    status: initial?.status || 'todo',
  });
  const [error, setError] = useState('');

  const selectedProject = state.projects.find((p) => p.id === form.projectId);
  const members = getMemberIds(form.projectId)
    .map((id) => state.users.find((u) => u.id === id))
    .filter(Boolean);

  const setField = (key) => (e) => {
    const value = e.target.value;
    setForm((prev) => ({ ...prev, [key]: value }));
    if (error) setError('');
  };

  const onProjectChange = (e) => {
    const projectId = e.target.value;
    const ids = getMemberIds(projectId);
    setForm((prev) => {
      let assigneeId = prev.assigneeId;
      if (!ids.includes(assigneeId)) {
        assigneeId = !editing && ids.includes(currentUser?.id) ? currentUser.id : '';
      }
      return { ...prev, projectId, assigneeId };
    });
    if (error) setError('');
  };

  const submit = (e) => {
    e.preventDefault();
    setError('');
    if (!form.title.trim()) {
      setError('Judul tugas wajib diisi.');
      return;
    }
    if (!form.projectId) {
      setError('Pilih proyek untuk tugas ini.');
      return;
    }
    const memberIds = getMemberIds(form.projectId);
    if (!form.assigneeId) {
      setError('Pilih penanggung jawab dari anggota proyek.');
      return;
    }
    if (!memberIds.includes(form.assigneeId)) {
      setError('Penanggung jawab harus anggota proyek yang dipilih.');
      return;
    }
    if (!form.startDate || !form.deadline) {
      setError('Tanggal mulai dan tenggat wajib diisi.');
      return;
    }
    if (form.deadline < form.startDate) {
      setError('Tenggat tidak boleh lebih awal dari tanggal mulai.');
      return;
    }
    onSubmit({
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
    });
  };

  if (!editing && availableProjects.length === 0) {
    const empty = (
      <EmptyState
        icon={<ListChecks size={26} />}
        title="Belum ada proyek yang bisa Anda kerjakan"
        text="Tugas selalu berada di dalam proyek. Minta ketua proyek menambahkan Anda ke salah satu proyek terlebih dahulu."
        action={
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              onCancel?.();
              navigate('/projects');
            }}
          >
            Lihat Daftar Proyek
          </button>
        }
      />
    );
    if (variant === 'modal') {
      return (
        <Modal title="Tambah Tugas" onClose={onCancel}>
          {empty}
        </Modal>
      );
    }
    return <div className="card">{empty}</div>;
  }

  const fields = (
    <>
      <Field label="Judul Tugas" required>
        <input
          className="input"
          value={form.title}
          onChange={setField('title')}
          placeholder="Contoh: Menyusun laporan mingguan"
          maxLength={100}
        />
      </Field>

      <Field
        label="Deskripsi Tugas"
        hint="Opsional. Jelaskan konteks, langkah, atau hasil yang diharapkan."
      >
        <textarea
          className="textarea"
          value={form.description}
          onChange={setField('description')}
          placeholder="Tuliskan detail singkat pekerjaan yang perlu dilakukan..."
          maxLength={600}
        />
      </Field>

      <div className="form-row">
        <Field label="Proyek" required>
          <select className="select" value={form.projectId} onChange={onProjectChange}>
            {availableProjects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </Field>

        <Field
          label="Penanggung Jawab"
          required
          hint={
            members.length === 0
              ? 'Belum ada anggota di proyek ini.'
              : 'Hanya anggota proyek yang dapat dipilih.'
          }
        >
          <select
            className="select"
            value={form.assigneeId}
            onChange={setField('assigneeId')}
          >
            <option value="">-- Pilih anggota proyek --</option>
            {members.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
                {u.id === currentUser?.id ? ' (Anda)' : ''}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="form-row">
        <Field label="Tanggal Mulai" required>
          <input
            className="input"
            type="date"
            value={form.startDate}
            onChange={setField('startDate')}
          />
        </Field>
        <Field
          label="Tenggat"
          required
          hint={
            selectedProject?.deadline
              ? `Tenggat proyek: ${fmtDate(selectedProject.deadline)}`
              : undefined
          }
        >
          <input
            className="input"
            type="date"
            value={form.deadline}
            onChange={setField('deadline')}
          />
        </Field>
      </div>

      <div className="form-row">
        <Field label="Prioritas" required>
          <select className="select" value={form.priority} onChange={setField('priority')}>
            {Object.entries(PRIORITY).map(([key, val]) => (
              <option key={key} value={key}>
                {val.label}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Status Tugas" required hint={STATUS_HELP[form.status]}>
          <select className="select" value={form.status} onChange={setField('status')}>
            {Object.entries(TASK_STATUS).map(([key, val]) => (
              <option key={key} value={key}>
                {val.label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      {error && <Alert tone="error">{error}</Alert>}
    </>
  );

  if (variant === 'page') {
    return (
      <div className="card form-card">
        <div className="form-card-head">
          <span className="eyebrow">{editing ? 'Perbarui tugas' : 'Tugas baru'}</span>
          <h2>{editing ? 'Edit Tugas' : 'Tambah Tugas Baru'}</h2>
          <p className="muted">
            {editing
              ? 'Perbarui informasi tugas, lalu simpan perubahan.'
              : 'Lengkapi detail tugas agar semua anggota tim memahami apa yang perlu dikerjakan.'}
          </p>
        </div>
        <form onSubmit={submit} noValidate>
          {fields}
          <div className="form-actions">
            <button className="btn btn-primary" type="submit">
              <Save size={16} /> {editing ? 'Simpan Perubahan' : 'Simpan Tugas'}
            </button>
            <button className="btn btn-outline" type="button" onClick={onCancel}>
              Batal
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <Modal
      title={editing ? 'Edit Tugas' : 'Tambah Tugas'}
      onClose={onCancel}
      large
      footer={
        <>
          <button type="button" className="btn btn-outline" onClick={onCancel}>
            Batal
          </button>
          <button type="submit" form={formId} className="btn btn-primary">
            <Save size={15} /> {editing ? 'Simpan Perubahan' : 'Simpan Tugas'}
          </button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} noValidate>
        {fields}
      </form>
    </Modal>
  );
};
