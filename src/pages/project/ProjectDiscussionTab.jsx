import React, { useState } from 'react';
import { Send, MessageSquare, Lightbulb } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { Card, Avatar, EmptyState, Alert } from '../../components/ui';
import { timeAgo, fmtDateTime, isProjectMember } from '../../utils/helpers';

export const ProjectDiscussionTab = ({ project }) => {
  const { state, currentUser, addProjectComment } = useApp();
  const [text, setText] = useState('');
  const comments = project.discussion || [];
  const isMember = isProjectMember(currentUser, project);

  const send = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    const ok = addProjectComment(project.id, text);
    if (ok) setText('');
  };

  return (
    <div className="discussion-layout">
      <Card
        title="Diskusi Proyek"
        sub={`${comments.length} pesan · gunakan ruang ini untuk koordinasi umum proyek`}
      >
        {comments.length ? (
          <div className="comment-list discussion-list">
            {comments.map((c) => {
              const u = state.users.find((x) => x.id === c.userId);
              const isMe = c.userId === currentUser?.id;
              return (
                <div key={c.id} className={`comment-item ${isMe ? 'mine' : ''}`}>
                  <Avatar name={u?.name || '?'} size="sm" />
                  <div className="comment-bubble">
                    <div className="spread" style={{ gap: 8 }}>
                      <b className="small">
                        {u?.name || 'Pengguna'}
                        {isMe ? ' (Anda)' : ''}
                      </b>
                      <span className="muted small" title={fmtDateTime(c.createdAt)}>
                        {timeAgo(c.createdAt)}
                      </span>
                    </div>
                    <p>{c.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            compact
            icon={<MessageSquare size={24} />}
            title="Belum ada diskusi"
            text="Mulai percakapan untuk membagi informasi, jadwal, atau keputusan proyek."
          />
        )}

        {isMember ? (
          <form onSubmit={send} className="comment-form comment-form-top">
            <input
              className="input"
              placeholder="Tulis pesan untuk tim..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={800}
              aria-label="Tulis pesan diskusi proyek"
            />
            <button className="btn btn-primary" type="submit" disabled={!text.trim()}>
              <Send size={15} /> Kirim
            </button>
          </form>
        ) : (
          <div style={{ marginTop: 14 }}>
            <Alert tone="info">
              Hanya anggota proyek yang dapat mengirim pesan di diskusi ini.
            </Alert>
          </div>
        )}
      </Card>

      <Card title="Tips Diskusi" sub="Agar koordinasi tetap jelas">
        <div className="tips-list">
          <div className="tips-item">
            <span className="tips-icon">
              <Lightbulb size={16} />
            </span>
            <div>
              <b className="small">Sebutkan konteksnya</b>
              <p className="muted small">
                Tuliskan nama tugas atau tanggal penting agar pesan mudah dipahami.
              </p>
            </div>
          </div>
          <div className="tips-item">
            <span className="tips-icon">
              <MessageSquare size={16} />
            </span>
            <div>
              <b className="small">Pisahkan topik khusus</b>
              <p className="muted small">
                Untuk pembahasan satu tugas, gunakan kolom komentar di halaman detail tugas.
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};
