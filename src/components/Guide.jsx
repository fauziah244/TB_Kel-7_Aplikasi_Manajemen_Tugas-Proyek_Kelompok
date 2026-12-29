import React from 'react';
import {
  FolderKanban,
  ListChecks,
  SquareKanban,
  BarChart3,
  ShieldCheck,
} from 'lucide-react';
import { Modal } from './ui';

export const GUIDE_STEPS = [
  {
    icon: FolderKanban,
    title: 'Buat proyek',
    text: 'Ketua proyek membuat wadah proyek, mengisi tenggat, lalu menambahkan anggota tim melalui tab Anggota.',
  },
  {
    icon: ListChecks,
    title: 'Tambahkan tugas',
    text: 'Anggota proyek dapat membuat tugas, memilih penanggung jawab, prioritas, tanggal mulai, dan tenggat.',
  },
  {
    icon: SquareKanban,
    title: 'Kerjakan bersama',
    text: 'Perbarui status di Papan Tugas atau halaman detail tugas, lalu berdiskusi dan unggah lampiran.',
  },
  {
    icon: BarChart3,
    title: 'Pantau progres',
    text: 'Lihat tenggat di Kalender, ringkasan di Dashboard, dan unduh laporan CSV di halaman Laporan.',
  },
];

export const GuideModal = ({ onClose }) => (
  <Modal
    title="Panduan Singkat TeamFlow"
    onClose={onClose}
    large
    footer={
      <button type="button" className="btn btn-primary" onClick={onClose}>
        Mengerti, mulai gunakan
      </button>
    }
  >
    <p className="muted" style={{ marginBottom: 16 }}>
      TeamFlow membantu mahasiswa, organisasi, dan tim kerja mengelola proyek
      serta tugas dalam satu tempat. Berikut alur penggunaannya:
    </p>
    <div className="guide-modal-grid">
      {GUIDE_STEPS.map((step, index) => {
        const Icon = step.icon;
        return (
          <div className="guide-modal-step" key={step.title}>
            <div className="guide-step-number">{index + 1}</div>
            <div>
              <div className="row" style={{ gap: 8 }}>
                <Icon size={17} />
                <b>{step.title}</b>
              </div>
              <p className="muted small" style={{ marginTop: 4 }}>
                {step.text}
              </p>
            </div>
          </div>
        );
      })}
    </div>
    <div className="alert alert-info" style={{ marginTop: 18 }}>
      <ShieldCheck size={17} />
      <div>
        <b>Peran pengguna:</b> Ketua Proyek dapat membuat proyek, mengelola
        anggota pada proyek miliknya, serta mengedit dan menghapus tugas di
        proyeknya. Anggota Tim dapat membuat tugas di proyek yang diikutinya,
        memperbarui status tugas, berkomentar, dan mengunggah lampiran.
      </div>
    </div>
  </Modal>
);
