import React, { useState } from 'react';
import { Modal, Field } from './ui';
import { useApp } from '../store/AppContext';

export const TaskForm = ({ initial, onSubmit, onCancel }) => {
  const { state } = useApp();
  const [form, setForm] = useState({
    title: initial?.title || '',
    description: initial?.description || '',
    projectId: initial?.projectId || state.projects[0]?.id || '',
    assigneeId: initial?.assigneeId || '',
    startDate: initial?.startDate || '',
    deadline: initial?.deadline || '',
    priority: initial?.priority || 'medium',
    status: initial?.status || 'todo',
  });
  const [error, setError] = useState('');

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) { setError('Judul tugas wajib diisi.'); return; }
    if (!form.projectId) { setError('Pilih proyek.'); return; }
    if (!form.assigneeId) { setError('Pilih penanggung jawab.'); return; }
    if (!form.startDate || !form.deadline) { setError('Tanggal mulai dan deadline wajib diisi.'); return; }
    if (form.deadline < form.startDate) { setError('Deadline harus setelah tanggal mulai.'); return; }
    onSubmit(form);
  };

  return (
    <Modal
      title={initial ? 'Edit Tugas' : 'Tambah Tugas'}
      onClose={onCancel}
      footer={
        <>
          <button className="btn btn-outline" onClick={onCancel}>Batal</button>
          <button className="btn btn-primary" onClick={submit}>Simpan Tugas</button>
        </>
      }
    >
      <form onSubmit={submit}>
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
      </form>
    </Modal>
  );
};

