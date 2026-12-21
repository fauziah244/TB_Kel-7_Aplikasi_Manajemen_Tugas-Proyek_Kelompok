import React, { useState } from 'react';
import { Modal, Field } from './ui';

export const ProjectForm = ({ initial, onSubmit, onCancel }) => {
  const [form, setForm] = useState({
    name: initial?.name || '',
    description: initial?.description || '',
    startDate: initial?.startDate || '',
    deadline: initial?.deadline || '',
    status: initial?.status || 'active',
  });
  const [error, setError] = useState('');

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) { setError('Nama proyek wajib diisi.'); return; }
    if (!form.startDate || !form.deadline) { setError('Tanggal mulai dan deadline wajib diisi.'); return; }
    if (form.deadline < form.startDate) { setError('Deadline harus setelah tanggal mulai.'); return; }
    onSubmit(form);
  };

  return (
    <Modal
      title={initial ? 'Edit Proyek' : 'Buat Proyek Baru'}
      onClose={onCancel}
      footer={
        <>
          <button className="btn btn-outline" onClick={onCancel}>Batal</button>
          <button className="btn btn-primary" onClick={submit}>Simpan</button>
        </>
      }
    >
      <form onSubmit={submit}>
        <Field label="Nama Proyek">
          <input className="input" value={form.name} onChange={set('name')} placeholder="Nama proyek" />
        </Field>
        <Field label="Deskripsi Proyek">
          <textarea className="textarea" value={form.description} onChange={set('description')} placeholder="Deskripsi singkat" />
        </Field>
        <div className="form-row">
          <Field label="Tanggal Mulai">
            <input className="input" type="date" value={form.startDate} onChange={set('startDate')} />
          </Field>
          <Field label="Tanggal Deadline">
            <input className="input" type="date" value={form.deadline} onChange={set('deadline')} />
          </Field>
        </div>
        <Field label="Status Proyek">
          <select className="select" value={form.status} onChange={set('status')}>
            <option value="active">Aktif</option>
            <option value="onhold">Tahan</option>
            <option value="completed">Selesai</option>
          </select>
        </Field>
        {error && <div className="form-error">{error}</div>}
      </form>
    </Modal>
  );
};
