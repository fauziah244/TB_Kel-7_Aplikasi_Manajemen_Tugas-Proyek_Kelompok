import React, { useId, useState } from 'react';
import { Save } from 'lucide-react';
import { Modal, Field, Alert } from './ui';
import { todayStr, dateOffset } from '../utils/helpers';

const STATUS_HELP = {
  active: 'Proyek sedang berjalan dan tugasnya aktif dikerjakan.',
  onhold: 'Proyek dijeda sementara, tetapi datanya tetap tersimpan.',
  completed: 'Proyek sudah selesai. Anda tetap dapat menambah tugas arsip bila perlu.',
};

export const ProjectForm = ({ initial, onSubmit, onCancel }) => {
  const editing = Boolean(initial);
  const rawId = useId();
  const formId = `project-form-${rawId.replace(/[^a-zA-Z0-9]/g, '')}`;
  const [form, setForm] = useState({
    name: initial?.name || '',
    description: initial?.description || '',
    startDate: initial?.startDate || todayStr(),
    deadline: initial?.deadline || dateOffset(30),
    status: initial?.status || 'active',
  });
  const [error, setError] = useState('');

  const setField = (key) => (e) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
    if (error) setError('');
  };

  const submit = (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim()) {
      setError('Nama proyek wajib diisi.');
      return;
    }
    if (!form.startDate || !form.deadline) {
      setError('Tanggal mulai dan tenggat proyek wajib diisi.');
      return;
    }
    if (form.deadline < form.startDate) {
      setError('Tenggat proyek tidak boleh lebih awal dari tanggal mulai.');
      return;
    }
    onSubmit({
      ...form,
      name: form.name.trim(),
      description: form.description.trim(),
    });
  };

  return (
    <Modal
      title={editing ? 'Edit Proyek' : 'Buat Proyek Baru'}
      onClose={onCancel}
      large
      footer={
        <>
          <button type="button" className="btn btn-outline" onClick={onCancel}>
            Batal
          </button>
          <button type="submit" form={formId} className="btn btn-primary">
            <Save size={15} /> {editing ? 'Simpan Perubahan' : 'Buat Proyek'}
          </button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} noValidate>
        <Field label="Nama Proyek" required>
          <input
            className="input"
            value={form.name}
            onChange={setField('name')}
            placeholder="Contoh: Tugas Besar Pemrograman Web"
            maxLength={80}
          />
        </Field>

        <Field
          label="Deskripsi Proyek"
          hint="Opsional. Jelaskan tujuan dan hasil akhir yang diharapkan."
        >
          <textarea
            className="textarea"
            value={form.description}
            onChange={setField('description')}
            placeholder="Tuliskan tujuan singkat proyek..."
            maxLength={400}
          />
        </Field>

        <div className="form-row">
          <Field label="Tanggal Mulai" required>
            <input
              className="input"
              type="date"
              value={form.startDate}
              onChange={setField('startDate')}
            />
          </Field>
          <Field label="Tenggat Proyek" required>
            <input
              className="input"
              type="date"
              value={form.deadline}
              onChange={setField('deadline')}
            />
          </Field>
        </div>

        <Field label="Status Proyek" hint={STATUS_HELP[form.status]}>
          <select className="select" value={form.status} onChange={setField('status')}>
            <option value="active">Aktif</option>
            <option value="onhold">Ditunda</option>
            <option value="completed">Selesai</option>
          </select>
        </Field>

        {!editing && (
          <div className="alert alert-info">
            Anda akan tercatat sebagai ketua proyek. Tambahkan anggota lain
            setelah proyek dibuat melalui tab <b>Anggota</b>.
          </div>
        )}

        {error && <Alert tone="error">{error}</Alert>}
      </form>
    </Modal>
  );
};
