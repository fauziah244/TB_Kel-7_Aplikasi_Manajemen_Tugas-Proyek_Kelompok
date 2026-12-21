import React, { useState } from 'react';
import { useApp } from '../../store/AppContext';
import { Avatar } from '../../components/ui';

export const ProjectDiscussionTab = ({ project }) => {
  const { state, currentUser, addProjectComment } = useApp();
  const [text, setText] = useState('');
  const comments = project.discussion || [];
  const isMember = project.members.includes(currentUser?.id);

  const send = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    addProjectComment(project.id, text);
    setText('');
  };

  return (
    <div className="card" style={{ maxWidth: 720 }}>
      <h3>Diskusi Proyek</h3>
      <p className="muted small">Diskusi umum untuk proyek ini.</p>
      <div className="col mt" style={{ gap: 14, maxHeight: 380, overflowY: 'auto' }}>
        {comments.map((c) => {
          const u = state.users.find((x) => x.id === c.userId);
          return (
            <div key={c.id} className="row" style={{ alignItems: 'flex-start' }}>
              <Avatar name={u?.name || '?'} />
              <div style={{ flex: 1 }}>
                <div className="spread"><b>{u?.name || 'Pengguna'}</b><span className="muted small">{new Date(c.createdAt).toLocaleString('id-ID')}</span></div>
                <p>{c.text}</p>
              </div>
            </div>
          );
        })}
        {!comments.length && <p className="muted">Belum ada komentar.</p>}
      </div>
      {isMember ? (
        <form onSubmit={send} className="row mt">
          <input className="input" placeholder="Tulis komentar..." value={text} onChange={(e) => setText(e.target.value)} />
          <button className="btn btn-primary" type="submit">Kirim</button>
        </form>
      ) : <p className="muted mt">Hanya anggota proyek yang dapat mengirim komentar.</p>}
    </div>
  );
};
