
import React, { useState } from 'react';
import { useApp } from '../../store/AppContext';
import { Card, Avatar } from '../../components/ui';

export const ProjectMembersTab = ({ project }) => {
  const {
    state,
    currentUser,
    deleteMember,
    addMemberToProject,
  } = useApp();

  const [addId, setAddId] = useState('');

  const canManage = currentUser?.role === 'lead';

  // Menampilkan pengguna yang belum menjadi anggota proyek
  const candidates = state.users.filter(
    (u) => !project.members.includes(u.id)
  );

  // Fungsi menghapus anggota dari proyek
  const handleDelete = (member) => {
    if (!canManage) return;

    // Mencegah ketua menghapus dirinya sendiri
    if (member.id === currentUser?.id) {
      window.alert('Kamu tidak bisa menghapus diri sendiri dari proyek.');
      return;
    }

    const confirmDelete = window.confirm(
      `Apakah kamu yakin ingin mengeluarkan ${member.name} dari proyek ini?\n\nAkun pengguna dan riwayat tugasnya akan tetap tersimpan.`
    );

    if (confirmDelete) {
      deleteMember(project.id, member.id);
    }
  };

  // Fungsi menambahkan anggota
  const handleAdd = () => {
    if (!addId) return;

    addMemberToProject(project.id, addId);
    setAddId('');
  };

  return (
    <div className="col" style={{ gap: 20 }}>

      {/* DAFTAR ANGGOTA PROYEK */}
      <Card
        title="Anggota Proyek"
        sub={`${project.members.length} anggota`}
      >
        <div className="col" style={{ gap: 12 }}>

          {project.members.map((id) => {
            const u = state.users.find((x) => x.id === id);

            if (!u) return null;

            const taskCount = state.tasks.filter(
              (t) =>
                t.assigneeId === id &&
                t.projectId === project.id
            ).length;

            return (
              <div
                key={id}
                className="spread"
                style={{
                  padding: '12px 0',
                  borderBottom: '1px solid var(--border, #ead9c5)',
                }}
              >

                {/* PROFIL ANGGOTA */}
                <div className="row">
                  <Avatar name={u.name} />

                  <div>
                    <b>{u.name}</b>

                    <div className="muted small">
                      {u.email}
                    </div>
                  </div>
                </div>

                {/* INFORMASI DAN TOMBOL AKSI */}
                <div className="row">

                  <span className="badge b-cream">
                    {u.role === 'lead'
                      ? 'Ketua Proyek'
                      : 'Anggota Tim'}
                  </span>

                  <span className="muted small">
                    {taskCount} tugas
                  </span>

                  {canManage && u.id !== currentUser?.id && (
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(u)}
                    >
                      Hapus
                    </button>
                  )}

                </div>

              </div>
            );
          })}

          {/* JIKA BELUM ADA ANGGOTA */}
          {project.members.length === 0 && (
            <p className="muted">
              Belum ada anggota proyek.
            </p>
          )}

        </div>
      </Card>

      {/* TAMBAH ANGGOTA PROYEK */}
      {canManage && (
        <Card
          title="Tambah Anggota"
          sub="Pilih anggota dari pengguna yang tersedia"
        >
          <div
            className="row"
            style={{
              alignItems: 'center',
              flexWrap: 'wrap',
            }}
          >

            <select
              className="select"
              value={addId}
              onChange={(e) => setAddId(e.target.value)}
            >
              <option value="">
                -- Pilih anggota --
              </option>

              {candidates.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.email})
                </option>
              ))}
            </select>

            <button
              type="button"
              className="btn btn-primary"
              disabled={!addId}
              onClick={handleAdd}
            >
              Tambahkan
            </button>

          </div>

          {candidates.length === 0 && (
            <p className="muted small">
              Semua pengguna sudah menjadi anggota proyek.
            </p>
          )}

        </Card>
      )}

    </div>
  );
};
