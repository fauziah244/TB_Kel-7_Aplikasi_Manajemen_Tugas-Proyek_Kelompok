import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { TASK_STATUS } from '../utils/helpers';

const WD = ['Sen', 'Sel', 'Rabu', 'Kum', 'Jum', 'Sab', 'Min'];

export const Calendar = () => {
  const { state } = useApp();
  const navigate = useNavigate();
  const now = new Date();
  const [cursor, setCursor] = useState(new Date(now.getFullYear(), now.getMonth(), 1));

  const y = cursor.getFullYear(), m = cursor.getMonth();
  const first = new Date(y, m, 1);
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const cells = [];
  const startOffset = (first.getDay() + 6) % 7;
  for (let i = 0; i < startOffset; i++) {
  cells.push(null);
}

  for (let d = 1; d <= daysInMonth; d++) {
  cells.push(d);
}

  const tasksByDate = {};
  state.tasks.forEach((t) => {
    if (t.deadline) { (tasksByDate[t.deadline] = tasksByDate[t.deadline] || []).push(t); }
  });

  return (
    <div className="col" style={{ gap: 20 }}>
      <div className="spread">
        <h2>Jadwal & Deadline</h2>
        <div className="row">
          <button className="icon-btn" onClick={() => setCursor(new Date(y, m - 1, 1))}><ChevronLeft size={16} /></button>
          <b>{y} {String(m + 1).padStart(2, '0')}</b>
          <button className="icon-btn" onClick={() => setCursor(new Date(y, m + 1, 1))}><ChevronRight size={16} /></button>
          <button className="btn btn-outline btn-sm" onClick={() => setCursor(new Date(now.getFullYear(), now.getMonth(), 1))}>Bulan Ini</button>
        </div>
      </div>
      <div className="card">
        <div className="cal-grid">
          {WD.map((w) => <div key={w} style={{ textAlign: 'center', fontWeight: 700, color: 'var(--maroon)', padding: 6 }}>{w}</div>)}
          {cells.map((d, i) => {
            if (d === null) return <div key={i} style={{ minHeight: 86 }} />;
            const key = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            const dayTasks = tasksByDate[key] || [];
            return (
              <div key={i} className={`cal-cell ${key === new Date().toISOString().slice(0, 10) ? 'today' : ''}`}>
                <div className="cal-day">{d}</div>
                {dayTasks.slice(0, 3).map((t) => (
                  <div
                    key={t.id}
                    className="cal-task"
                    style={{ background: t.status === 'done' ? '#5B1725' : t.status === 'inprogress' ? '#7B2638' : '#E5B94B' }}
                    title={t.title}
                    onClick={() => navigate('/tasks/' + t.id)}
                  >{t.title}</div>
                ))}
                {dayTasks.length > 3 && <div className="muted small">+{dayTasks.length - 3} lainnya</div>}
              </div>
            );
          })}
        </div>
      </div>
      <div className="row">
        {Object.entries(TASK_STATUS).map(([k, v]) => (
          <span key={k} className="muted small"><span className="legend-dot" style={{ background: k === 'done' ? '#5B1725' : k === 'inprogress' ? '#7B2638' : '#E5B94B' }} />{v.label}</span>
        ))}
      </div>
    </div>
  );
};
