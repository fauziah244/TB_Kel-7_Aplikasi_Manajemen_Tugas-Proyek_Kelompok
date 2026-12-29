import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Clock,
  ListTodo,
  AlertTriangle,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { Card, Badge, Avatar, EmptyState } from '../components/ui';
import {
  TASK_STATUS,
  PRIORITY,
  fmtDateLong,
  timeAgo,
  deadlineInfo,
  toDateStr,
  todayStr,
  isOverdue,
} from '../utils/helpers';

const WD = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

const buildMonthCells = (year, month) => {
  const first = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset = (first.getDay() + 6) % 7;
  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  return cells;
};

export const Calendar = () => {
  const { state } = useApp();
  const navigate = useNavigate();
  const now = new Date();
  const today = todayStr();
  const [cursor, setCursor] = useState(new Date(now.getFullYear(), now.getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState(today);

  const y = cursor.getFullYear();
  const m = cursor.getMonth();
  const cells = useMemo(() => buildMonthCells(y, m), [y, m]);

  const tasksByDate = useMemo(() => {
    const map = {};
    state.tasks.forEach((t) => {
      if (!t.deadline) return;
      if (!map[t.deadline]) map[t.deadline] = [];
      map[t.deadline].push(t);
    });
    return map;
  }, [state.tasks]);

  const monthTaskCount = state.tasks.filter(
    (t) => t.deadline && t.deadline.startsWith(`${y}-${String(m + 1).padStart(2, '0')}`)
  ).length;

  const selectedTasks = (tasksByDate[selectedDate] || []).slice().sort((a, b) => {
    const weight = { high: 0, medium: 1, low: 2 };
    return weight[a.priority] - weight[b.priority];
  });

  const goMonth = (offset) => {
    const next = new Date(y, m + offset, 1);
    setCursor(next);
    setSelectedDate(toDateStr(next));
  };

  const goToday = () => {
    setCursor(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDate(today);
  };

  return (
    <div className="col" style={{ gap: 20 }}>
      <div className="page-head">
        <div>
          <span className="eyebrow">Ruang Kerja</span>
          <h2>Kalender &amp; Tenggat</h2>
          <p className="muted">
            Lihat sebaran tenggat tugas setiap bulan. Klik tanggal untuk melihat
            daftar tugas pada hari tersebut.
          </p>
        </div>
      </div>

      <Card>
        <div className="cal-toolbar">
          <div className="row" style={{ gap: 8 }}>
            <button
              type="button"
              className="icon-btn"
              onClick={() => goMonth(-1)}
              aria-label="Bulan sebelumnya"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => goMonth(1)}
              aria-label="Bulan berikutnya"
            >
              <ChevronRight size={18} />
            </button>
            <h3 className="cal-month">
              {cursor.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}
            </h3>
          </div>
          <div className="row">
            <span className="muted small cal-month-count">
              <ListTodo size={14} /> {monthTaskCount} tenggat bulan ini
            </span>
            <button type="button" className="btn btn-outline btn-sm" onClick={goToday}>
              Hari Ini
            </button>
          </div>
        </div>

        <div className="cal-scroll">
          <div className="cal-inner">
            <div className="cal-grid cal-head">
              {WD.map((w, idx) => (
                <div
                  key={w}
                  className={`cal-weekday ${idx >= 5 ? 'weekend' : ''}`}
                >
                  {w}
                </div>
              ))}
            </div>

            <div className="cal-grid">
              {cells.map((d, i) => {
                if (d === null) {
                  return <div key={`empty-${i}`} className="cal-blank" aria-hidden="true" />;
                }
                const key = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                const dayTasks = tasksByDate[key] || [];
                const isToday = key === today;
                const isSelected = key === selectedDate;
                const weekday = new Date(y, m, d).getDay();
                return (
                  <button
                    type="button"
                    key={key}
                    className={`cal-cell ${isToday ? 'today' : ''} ${
                      isSelected ? 'selected' : ''
                    } ${weekday === 0 || weekday === 6 ? 'weekend' : ''}`}
                    onClick={() => setSelectedDate(key)}
                    aria-label={`${fmtDateLong(key)}, ${dayTasks.length} tugas`}
                    aria-pressed={isSelected}
                  >
                    <span className="cal-day">
                      <span>{d}</span>
                      {isToday && <span className="cal-today-label">Hari ini</span>}
                    </span>
                    <span className="cal-tasks">
                      {dayTasks.slice(0, 3).map((t) => (
                        <span
                          key={t.id}
                          className={`cal-task cal-task-${t.status}`}
                          title={`${t.title} — ${TASK_STATUS[t.status].label}`}
                        >
                          {t.title}
                        </span>
                      ))}
                      {dayTasks.length > 3 && (
                        <span className="cal-more">+{dayTasks.length - 3} lainnya</span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="cal-legend">
          <span className="muted small">Keterangan status:</span>
          {Object.entries(TASK_STATUS).map(([key, val]) => (
            <span key={key} className="row small" style={{ gap: 6 }}>
              <span className={`legend-dot cal-legend-${key}`} />
              {val.label}
            </span>
          ))}
        </div>
      </Card>

      <Card
        title={`Agenda · ${fmtDateLong(selectedDate)}`}
        sub={
          selectedTasks.length
            ? `${selectedTasks.length} tugas jatuh tempo pada tanggal ini`
            : 'Tidak ada tugas yang jatuh tempo pada tanggal ini'
        }
      >
        {selectedTasks.length ? (
          <div className="agenda-list">
            {selectedTasks.map((t) => {
              const project = state.projects.find((p) => p.id === t.projectId);
              const assignee = state.users.find((u) => u.id === t.assigneeId);
              const info = deadlineInfo(t.deadline);
              const overdue = isOverdue(t, today);
              return (
                <button
                  type="button"
                  key={t.id}
                  className={`agenda-item ${overdue ? 'overdue' : ''}`}
                  onClick={() => navigate(`/tasks/${t.id}`)}
                >
                  <span className="agenda-main">
                    <span className="row" style={{ gap: 8 }}>
                      <b>{t.title}</b>
                      <Badge cls={TASK_STATUS[t.status].cls}>
                        {TASK_STATUS[t.status].label}
                      </Badge>
                      <Badge cls={PRIORITY[t.priority].cls}>
                        {PRIORITY[t.priority].label}
                      </Badge>
                    </span>
                    <span className="muted small">
                      {project?.name || 'Tanpa proyek'}
                      {assignee ? ` · Penanggung jawab: ${assignee.name}` : ' · Belum ditugaskan'}
                    </span>
                    {info && t.status !== 'done' && (
                      <span className={`deadline-note tone-${info.tone}`}>
                        {overdue ? <AlertTriangle size={13} /> : <Clock size={13} />}
                        {info.label}
                      </span>
                    )}
                  </span>
                  <span className="agenda-side">
                    {assignee && <Avatar name={assignee.name} size="sm" />}
                    {t.completedAt && t.status === 'done' && (
                      <span className="muted small">Selesai {timeAgo(t.completedAt)}</span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <EmptyState
            compact
            icon={<CalendarDays size={24} />}
            title="Tidak ada agenda"
            text="Pilih tanggal lain yang memiliki penanda tugas, atau tambahkan tugas baru dengan tenggat pada tanggal ini."
          />
        )}
      </Card>
    </div>
  );
};
