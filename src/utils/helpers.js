// -------------------- Utilitas umum --------------------
export const uid = () =>
  Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);

const pad = (n) => String(n).padStart(2, '0');

// -------------------- Tanggal (selalu memakai zona waktu lokal) --------------------
export const toDateStr = (value = new Date()) => {
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const dateOffset = (days, base = new Date()) => {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  d.setDate(d.getDate() + days);
  return toDateStr(d);
};

export const todayStr = () => toDateStr(new Date());

export const parseDate = (value) => {
  if (!value) return null;
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
};

/** Mengubah nilai tanggal/waktu apa pun menjadi YYYY-MM-DD menurut waktu lokal. */
export const dateOnly = (value) => {
  const d = parseDate(value);
  return d ? toDateStr(d) : '';
};

export const fmtDate = (value, fallback = '-') => {
  const d = parseDate(value);
  if (!d) return fallback;
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const fmtDateLong = (value, fallback = '-') => {
  const d = parseDate(value);
  if (!d) return fallback;
  return d.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

export const fmtDateTime = (value, fallback = '-') => {
  const d = parseDate(value);
  if (!d) return fallback;
  return d.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const startOfToday = () => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
};

/** Selisih hari dari hari ini ke tanggal target (negatif = sudah lewat). */
export const daysUntil = (value) => {
  const d = parseDate(value);
  if (!d) return null;
  const target = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.round((target.getTime() - startOfToday().getTime()) / 86400000);
};

/** Informasi tenggat yang siap ditampilkan pada badge. */
export const deadlineInfo = (value) => {
  const days = daysUntil(value);
  if (days === null) return null;
  if (days < 0) {
    return { days, tone: 'danger', label: `Terlambat ${Math.abs(days)} hari` };
  }
  if (days === 0) return { days, tone: 'warning', label: 'Jatuh tempo hari ini' };
  if (days === 1) return { days, tone: 'warning', label: 'Jatuh tempo besok' };
  if (days <= 3) return { days, tone: 'warning', label: `${days} hari lagi` };
  return { days, tone: 'normal', label: `${days} hari lagi` };
};

export const isOverdue = (task, today = todayStr()) =>
  Boolean(task && task.status !== 'done' && task.deadline && task.deadline < today);

export const countOverdue = (tasks) =>
  tasks.filter((t) => isOverdue(t)).length;

// -------------------- Label & warna status --------------------
export const PRIORITY = {
  low: { label: 'Rendah', cls: 'b-neutral' },
  medium: { label: 'Sedang', cls: 'b-warning' },
  high: { label: 'Tinggi', cls: 'b-danger' },
};

export const TASK_STATUS = {
  todo: { label: 'Belum Dimulai', cls: 'b-neutral' },
  inprogress: { label: 'Sedang Dikerjakan', cls: 'b-warning' },
  done: { label: 'Selesai', cls: 'b-success' },
};

export const TASK_STATUS_SHORT = {
  todo: 'Belum Dimulai',
  inprogress: 'Dikerjakan',
  done: 'Selesai',
};

export const PROJECT_STATUS = {
  active: { label: 'Aktif', cls: 'b-info' },
  completed: { label: 'Selesai', cls: 'b-success' },
  onhold: { label: 'Ditunda', cls: 'b-warning' },
};

export const ROLE_LABEL = {
  lead: 'Ketua Proyek',
  member: 'Anggota Tim',
};

export const ROLE_BADGE = {
  lead: 'b-maroon',
  member: 'b-neutral',
};

export const NOTIF_DEFAULTS = { task: true, comment: true, project: true };

export const NOTIF_OPTIONS = [
  {
    key: 'task',
    label: 'Tugas & tenggat waktu',
    desc: 'Perubahan status, tugas baru, lampiran, dan pengingat tenggat.',
  },
  {
    key: 'comment',
    label: 'Komentar & diskusi',
    desc: 'Komentar baru pada tugas dan diskusi proyek.',
  },
  {
    key: 'project',
    label: 'Proyek & anggota tim',
    desc: 'Proyek baru, perubahan proyek, serta penambahan atau pengeluaran anggota.',
  },
];

// -------------------- Progres & ringkasan --------------------
export const projectProgress = (tasks) => {
  if (!tasks.length) return 0;
  const done = tasks.filter((t) => t.status === 'done').length;
  return Math.round((done / tasks.length) * 100);
};

export const taskCounts = (tasks) => ({
  total: tasks.length,
  done: tasks.filter((t) => t.status === 'done').length,
  inprogress: tasks.filter((t) => t.status === 'inprogress').length,
  todo: tasks.filter((t) => t.status === 'todo').length,
});

// -------------------- Hak akses --------------------
export const canCreateProject = (user) => user?.role === 'lead';

/** Ketua proyek hanya dapat mengelola proyek miliknya sendiri. */
export const canManageProject = (user, project) =>
  Boolean(user && project && user.role === 'lead' && project.ownerId === user.id);

/** Anggota proyek (termasuk ketua/pemilik) dapat berkolaborasi di dalam proyek. */
export const isProjectMember = (user, project) =>
  Boolean(
    user &&
      project &&
      (canManageProject(user, project) || (project.members || []).includes(user.id))
  );

export const canCreateTask = (user, project) => isProjectMember(user, project);

export const canUpdateTaskStatus = (user, project) => isProjectMember(user, project);

export const canEditTask = (user, task, project) =>
  canManageProject(user, project) ||
  Boolean(
    user &&
      task?.creatorId &&
      task.creatorId === user.id &&
      isProjectMember(user, project)
  );

export const canDeleteTask = (user, task, project) => canEditTask(user, task, project);

export const projectMemberIds = (project) =>
  Array.from(
    new Set([project?.ownerId, ...(project?.members || [])].filter(Boolean))
  );

export const getProjectMembers = (state, project) =>
  projectMemberIds(project)
    .map((id) => state.users.find((u) => u.id === id))
    .filter(Boolean);

// -------------------- Format lain --------------------
export const initials = (name = '') => {
  const words = String(name).trim().split(/\s+/).filter(Boolean);
  if (!words.length) return '?';
  return words
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
};

export const fileValid = (file) =>
  Boolean(file) &&
  /\.(pdf|doc|docx|png|jpe?g|zip)$/i.test(file.name) &&
  file.size <= 5 * 1024 * 1024;

export const fileSize = (bytes = 0) => {
  if (bytes >= 1024 * 1024) return (bytes / 1024 / 1024).toFixed(2) + ' MB';
  if (bytes >= 1024) return Math.round(bytes / 1024) + ' KB';
  return bytes + ' B';
};

export const fileExt = (name = '') => {
  const parts = String(name).split('.');
  if (parts.length < 2) return 'FILE';
  return parts.pop().toUpperCase().slice(0, 4);
};

export const timeAgo = (iso) => {
  const d = parseDate(iso);
  if (!d) return '-';
  const diff = Date.now() - d.getTime();
  if (diff < 0) return 'Baru saja';
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'Baru saja';
  if (m < 60) return `${m} menit lalu`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} jam lalu`;
  const days = Math.floor(h / 24);
  if (days === 1) return 'Kemarin';
  if (days < 30) return `${days} hari lalu`;
  return fmtDate(d);
};

export const greeting = (date = new Date()) => {
  const h = date.getHours();
  if (h < 11) return 'Selamat pagi';
  if (h < 15) return 'Selamat siang';
  if (h < 18) return 'Selamat sore';
  return 'Selamat malam';
};

export const sortByDeadline = (a, b) =>
  (a.deadline || '9999-12-31').localeCompare(b.deadline || '9999-12-31');

export const fileIconLabel = (attachment) =>
  fileExt(attachment?.name) || (attachment?.type ? String(attachment.type).toUpperCase() : 'FILE');
