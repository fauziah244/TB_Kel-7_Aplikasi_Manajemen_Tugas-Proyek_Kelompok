import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../store/AppContext';
import { Card, Field } from '../components/ui';
import { PRIORITY, TASK_STATUS } from '../utils/helpers';

export const TaskFormPage = ({ id }) => {
  const { state, currentUser, addTask, updateTask } = useApp();
  const navigate = useNavigate();
  const editing = id ? state.tasks.find((t) => t.id === id) : null;
  const [form, setForm] = useState({
    title: editing?.title || '',
    description: editing?.description || '',
    projectId: editing?.projectId || '',
    assigneeId: editing?.assigneeId || '',
    startDate: editing?.startDate || '',
    deadline: editing?.deadline || '',
    priority: editing?.priority || 'medium',
    status: editing?.status || 'todo',
  });
  const [error, setError] = useState('');

  if (id && !editing) return <div className="card">Tugas tidak ditemukan.</div>;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const submit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) { setError('Judul tugas wajib diisi.'); return; }
    if (!form.projectId) { setError('Pilih proyek.'); return; }
    if (!form.assigneeId) { setError('Pilih penanggung jawab.'); return; }
    if (!form.startDate || !form.deadline) { setError('Tanggal mulai dan deadline wajib diisi.'); return; }
    if (form.deadline < form.startDate) { setError('Deadline harus setelah tanggal mulai.'); return; }
    if (editing) { updateTask(editing.id, form); navigate('/tasks/' + editing.id); }
    else { addTask(form); navigate('/tasks'); }
  };

  return (
    <div className="col" style={{ gap: 20, maxWidth: 760 }}>
      <div className="card">
        <h2>{editing ? 'Edit Tugas' : 'Tambah Tugas'}</h2>
        <p className="muted">Isi detail tugas dengan benar.</p>
        <form onSubmit={submit} className="mt">
          <Field label="Judul Tugas">
            <input className="input" value={form.title} onChange={set('title')} placeholder="Judul tugas" />
          </Field>
          <Field label="Deskripsi Tugas">
            <textarea className="textarea" value={form.description} onChange={set('description')} placeholder="Deskripsi singkat" />
          </Field>
          <Field label="Pilih Proyek">
            <select className="select" value={form.projectId} onChange={set('projectId')}>
              {state.projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </Field>
          <Field label="Penanggung Jawab">
            <select className="select" value={form.assigneeId} onChange={set('assigneeId')}>
              <option value="">-- Pilih anggota --</option>
              {state.users.filter((u) => u.role === 'member').map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </Field>
          <div className="form-row">
            <Field label="Tanggal Mulai"><input className="input" type="date" value={form.startDate} onChange={set('startDate')} /></Field>
            <Field label="Deadline"><input className="input" type="date" value={form.deadline} onChange={set('deadline')} /></Field>
          </div>
          <div className="form-row">
            <Field label="Prioritas">
              <select className="select" value={form.priority} onChange={set('priority')}>
                <option value="low">Rendah</option>
                <option value="medium">Sedang</option>
                <option value="high">Tinggi</option>
              </select>
            </Field>
            <Field label="Status Tugas">
              <select className="select" value={form.status} onChange={set('status')}>
                <option value="todo">To Do</option>
                <option value="inprogress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </Field>
          </div>
          {error && <div className="form-error">{error}</div>}
          <div className="row mt">
            <button className="btn btn-primary" type="submit">Simpan Tugas</button>
            <button className="btn btn-outline" type="button" onClick={() => navigate(-1)}>Batal</button>
          </div>
        </form>
      </div>
    </div>
  );
};
