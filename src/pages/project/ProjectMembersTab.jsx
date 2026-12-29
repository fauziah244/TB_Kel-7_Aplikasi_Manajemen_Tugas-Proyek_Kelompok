import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { UserPlus, Trash2, Users, Crown, Info } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { Card, Avatar, Badge, Modal, EmptyState, Alert } from '../../components/ui';
import {
  ROLE_LABEL,
  ROLE_BADGE,
  canManageProject,
} from '../../utils/helpers';

export const ProjectMembersTab = ({ project }) => {
  const { state, currentUser, removeProjectMember, addMemberToProject } = useApp();
  const [addId, setAddId] = useState('');
  const [addError, setAddError] = useState('');
  const [removing, setRemoving] = useState(null);

  const canManage = canManageProject(currentUser, project);
  const candidates = state.users.filter((u) => !project.members.includes(u.id));

  const ownerFirst = [...project.members].sort((a, b) => {
    if (a === project.ownerId) return -1;
    if (b === project.ownerId) return 1;
    return 0;
  });

  const handleAdd = () => {
    if (!addId) return;
    const err = addMemberToProject(project.id, addId);
    setAddError(err || '');
    if (!err) setAddId('');
  };

  const confirmRemove = () => {
    if (!removing) return;
    const err = removeProjectMember(project.id, removing.id);
    if (err) setAddError(err);
    setRemoving(null);
  };

  const removingTaskCount = removing
    ? state.tasks.filter(
        (t) => t.projectId === project.id && t.assigneeId === removing.id
      ).length
    : 0;

  return (
    <div className={`members-layout ${canManage ? '' : 'single'}`}>
      <Card
        title="Anggota Proyek"
        sub={`${project.members.length} orang tergabung dalam proyek ini`}
      >
        {ownerFirst.length ? (
          <div className="member-list">
            {ownerFirst.map((id) => {
              const u = state.users.find((x) => x.id === id);
              if (!u) return null;
              const projectTasks = state.tasks.filter(
                (t) => t.projectId === project.id && t.assigneeId === id
              );
              const doneTasks = projectTasks.filter((t) => t.status === 'done').length;
              const isOwner = u.id === project.ownerId;
              return (
                <div key={id} className="member-row">
                  <div className="member-main">
                    <Avatar name={u.name} />
                    <div style={{ minWidth: 0 }}>
                      <div className="row" style={{ gap: 7 }}>
                        <b>{u.name}</b>
                        {u.id === currentUser?.id && <Badge cls="b-gold">Anda</Badge>}
                        {isOwner && (
                          <Badge cls="b-maroon">
                            <Crown size={12} /> Ketua Proyek
                          </Badge>
                        )}
                        {!isOwner && (
                          <Badge cls={ROLE_BADGE[u.role] || 'b-neutral'}>
                            {ROLE_LABEL[u.role]}
                          </Badge>
                        )}
                      </div>
                      <div className="muted small member-email">{u.email}</div>
                    </div>
                  </div>
                  <div className="member-side">
                    <div className="member-stats">
                      <span>
                        <b>{projectTasks.length}</b> tugas
                      </span>
                      <span className="muted">&middot;</span>
                      <span className="muted">{doneTasks} selesai</span>
                    </div>
                    {canManage && !isOwner && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm text-danger"
                        onClick={() => setRemoving(u)}
                        aria-label={`Keluarkan ${u.name} dari proyek`}
                      >
                        <Trash2 size={14} /> Keluarkan
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            compact
            icon={<Users size={24} />}
            title="Belum ada anggota"
            text="Tambahkan anggota agar proyek dapat dikerjakan bersama."
          />
        )}
      </Card>

      <div className="col" style={{ gap: 20 }}>
        {canManage ? (
          <Card title="Tambah Anggota" sub="Pilih pengguna yang belum bergabung">
            <div className="col" style={{ gap: 10 }}>
              <label className="field-label" htmlFor="add-project-member">
                <span className="label">Pilih Anggota</span>
                <select
                  id="add-project-member"
                  className="select"
                  value={addId}
                  onChange={(e) => {
                    setAddId(e.target.value);
                    if (addError) setAddError('');
                  }}
                  disabled={candidates.length === 0}
                >
                  <option value="">
                    {candidates.length === 0
                      ? 'Semua pengguna sudah menjadi anggota'
                      : '-- Pilih anggota --'}
                  </option>
                  {candidates.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} — {ROLE_LABEL[u.role]}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!addId}
                onClick={handleAdd}
              >
                <UserPlus size={15} /> Tambahkan ke Proyek
              </button>
              {addError && <Alert tone="error">{addError}</Alert>}
              <p className="hint">
                Anggota yang ditambahkan dapat membuat tugas, memperbarui status,
                berkomentar, dan mengunggah lampiran di proyek ini.
              </p>
            </div>
          </Card>
        ) : (
          <Card title="Akses Anggota" sub="Informasi hak akses">
            <div className="alert alert-info" style={{ marginBottom: 12 }}>
              <Info size={17} />
              <div>
                Hanya ketua proyek yang dapat menambah atau mengeluarkan anggota.
              </div>
            </div>
            <p className="muted small">
              Perlu akun baru? Ketua proyek dapat membuat akun melalui halaman{' '}
              <Link to="/members">Anggota Tim</Link>.
            </p>
          </Card>
        )}

        <Card title="Catatan" sub="Menjaga data tetap rapi">
          <p className="muted small">
            Mengeluarkan anggota dari proyek tidak menghapus akunnya. Tugas di
            proyek ini yang sebelumnya ditugaskan kepadanya akan menjadi{' '}
            <b>belum ditugaskan</b> agar dapat segera dialihkan.
          </p>
        </Card>
      </div>

      {removing && (
        <Modal
          title="Keluarkan Anggota dari Proyek?"
          onClose={() => setRemoving(null)}
          footer={
            <>
              <button className="btn btn-outline" onClick={() => setRemoving(null)}>
                Batal
              </button>
              <button className="btn btn-danger" onClick={confirmRemove}>
                <Trash2 size={15} /> Ya, Keluarkan
              </button>
            </>
          }
        >
          <p>
            <b>{removing.name}</b> akan dikeluarkan dari proyek{' '}
            <b>{project.name}</b>. Akun dan riwayat komentarnya tetap tersimpan.
          </p>
          {removingTaskCount > 0 && (
            <div className="alert alert-warning" style={{ marginTop: 14 }}>
              <Info size={17} />
              <div>
                Ada <b>{removingTaskCount} tugas</b> di proyek ini yang ditugaskan
                kepadanya. Tugas tersebut akan menjadi belum ditugaskan.
              </div>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
};
