export const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);

export const fmtDate = (d) => {
  if (!d) return '-';
  const dt = new Date(d + 'T00:00:00');
  return dt.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
};
export const todayStr = () => new Date().toISOString().slice(0, 10);

export const PRIORITY = {
  low: { label: 'Rendah', cls: 'b-cream' },
  medium: { label: 'Sedang', cls: 'b-mustard' },
  high: { label: 'Tinggi', cls: 'b-burgundy' },
};
export const TASK_STATUS = {
  todo: { label: 'To Do', cls: 'b-cream' },
  inprogress: { label: 'In Progress', cls: 'b-mustard' },
  done: { label: 'Done', cls: 'b-maroon' },
};
export const PROJECT_STATUS = {
  active: { label: 'Aktif', cls: 'b-mustard' },
  completed: { label: 'Selesai', cls: 'b-maroon' },
  onhold: { label: 'Tahan', cls: 'b-burgundy' },
};
export const ROLE_LABEL = { lead: 'Ketua Proyek', member: 'Anggota Tim' };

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

export const initials = (name) =>
  name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

export const fileValid = (file) => {
  const ok = /\.(pdf|doc|docx|png|jpe?g|zip)$/i.test(file.name) && file.size <= 5 * 1024 * 1024;
  return ok;
};
export const fileSize = (bytes) => {
  if (bytes > 1024 * 1024) return (bytes / 1024 / 1024).toFixed(2) + ' MB';
  if (bytes > 1024) return Math.round(bytes / 1024) + ' KB';
  return bytes + ' B';
};
export const timeAgo = (iso) => {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'Baru saja';
  if (m < 60) return m + ' menit lalu';
  const h = Math.floor(m / 60);
  if (h < 24) return h + ' jam lalu';
  const d = Math.floor(h / 24);
  if (d < 30) return d + ' hari lalu';
  return fmtDate(iso.slice(0, 10));
};
