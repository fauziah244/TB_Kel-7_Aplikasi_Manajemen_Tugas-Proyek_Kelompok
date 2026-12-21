import { uid } from '../utils/helpers';

const users = [
  { id: 'u1', name: 'Rizky Pratama', email: 'lead@teamflow.app', password: 'password', role: 'lead' },
  { id: 'u2', name: 'Sari Wulandari', email: 'sari@teamflow.app', password: 'password', role: 'member' },
  { id: 'u3', name: 'Bimo Anggara', email: 'bimo@teamflow.app', password: 'password', role: 'member' },
  { id: 'u4', name: 'Lina Chandra', email: 'lina@teamflow.app', password: 'password', role: 'member' },
];

const projects = [
  {
    id: 'p1', name: 'Redesign Aplikasi Mobile', description: 'Redesain antarmuka aplikasi mobile dengan fokus pada pengalaman pengguna baru.',
    ownerId: 'u1', startDate: '2026-11-02', deadline: '2026-12-20',
    status: 'active', members: ['u1', 'u2', 'u3', 'u4'],
  },
  {
    id: 'p2', name: 'Migrasi ke React', description: 'Migasi aplikasi lama ke React dengan build pipeline baru.',
    ownerId: 'u1', startDate: '2026-12-01', deadline: '2027-01-31',
    status: 'active', members: ['u1', 'u2', 'u3', 'u4'],
  },
  {
    id: 'p3', name: 'Workshop UX Design', description: 'Workshop desain UX untuk seluruh anggota tim.',
    ownerId: 'u1', startDate: '2026-11-20', deadline: '2026-12-10',
    status: 'active', members: ['u1', 'u3', 'u4'],
  },
  {
    id: 'p4', name: 'Integrasi Payment Gateway', description: 'Integrasikan gateway pembayaran pihak ketiga.',
    ownerId: 'u1', startDate: '2026-10-05', deadline: '2026-12-31',
    status: 'active', members: ['u1', 'u2', 'u3'],
  },
  {
    id: 'p5', name: 'Redaksi Konten Blog', description: 'Penulisan dan publikasi konten blog untuk perusahaan.',
    ownerId: 'u1', startDate: '2026-12-15', deadline: '2027-01-15',
    status: 'onhold', members: ['u2', 'u4'],
  },
];

const tasks = [
  { id: 't1', projectId: 'p1', title: 'Riset pengguna baru', description: 'Jalankan riset pengguna untuk persona utama.', assigneeId: 'u2', priority: 'medium', status: 'done', startDate: '2026-11-02', deadline: '2026-11-12', createdAt: '2026-11-01' },
  { id: 't2', projectId: 'p1', title: 'Desain wireframe', description: 'Buat wireframe halaman utama aplikasi.', assigneeId: 'u3', priority: 'high', status: 'inprogress', startDate: '2026-11-10', deadline: '2026-11-25', createdAt: '2026-11-05' },
  { id: 't3', projectId: 'p1', title: 'Implementasi halaman beranda', description: 'Implementasi halaman beranda sesuai desain.', assigneeId: 'u1', priority: 'high', status: 'todo', startDate: '2026-11-20', deadline: '2026-12-15', createdAt: '2026-11-10' },
  { id: 't4', projectId: 'p1', title: 'Testing lint', description: 'Periksa kode dengan linter project.', assigneeId: 'u4', priority: 'low', status: 'todo', startDate: '2026-12-10', deadline: '2026-12-18', createdAt: '2026-11-12' },
  { id: 't5', projectId: 'p3', title: 'Outline brief workshop', description: 'Buat outline topik workshop.', assigneeId: 'u2', priority: 'medium', status: 'done', startDate: '2026-11-20', deadline: '2026-11-28', createdAt: '2026-11-19' },
  { id: 't6', projectId: 'p3', title: 'Kebutuhan riset UX', description: 'Kumpulkan kebutuhan riset dari stakeholder.', assigneeId: 'u3', priority: 'high', status: 'inprogress', startDate: '2026-11-25', deadline: '2026-12-01', createdAt: '2026-11-24' },
  { id: 't7', projectId: 'p4', title: 'Setup API gateway', description: 'Siapkan konfigurasi gateway API.', assigneeId: 'u1', priority: 'high', status: 'done', startDate: '2026-10-10', deadline: '2026-11-05', createdAt: '2026-10-08' },
  { id: 't8', projectId: 'p4', title: 'Integrasi pembayaran', description: 'Integrasi pembayaran via gateway.', assigneeId: 'u2', priority: 'high', status: 'inprogress', startDate: '2026-11-20', deadline: '2026-12-24', createdAt: '2026-11-19' },
  { id: 't9', projectId: 'p5', title: 'Penulisan artikel 1', description: 'Tulis artikel blog pertama.', assigneeId: 'u4', priority: 'low', status: 'todo', startDate: '2026-12-20', deadline: '2026-12-22', createdAt: '2026-12-18' },
  { id: 't10', projectId: 'p2', title: 'Setup CI pipeline', description: 'Setup pipeline CI untuk proyek migrasi.', assigneeId: 'u1', priority: 'medium', status: 'done', startDate: '2026-12-01', deadline: '2026-12-05', createdAt: '2026-11-30' },
  { id: 't11', projectId: 'p2', title: 'Migrasi modul auth', description: 'Migrasi modul autentikasi ke React.', assigneeId: 'u2', priority: 'high', status: 'inprogress', startDate: '2026-12-10', deadline: '2027-01-10', createdAt: '2026-12-09' },
  { id: 't12', projectId: 'p2', title: 'Migrasi modul data', description: 'Migrasi modul data ke React.', assigneeId: 'u3', priority: 'medium', status: 'todo', startDate: '2026-12-15', deadline: '2027-01-20', createdAt: '2026-12-14' },
  { id: 't13', projectId: 'p2', title: 'Migrasi modul UI', description: 'Migrasi modul UI ke React.', assigneeId: 'u4', priority: 'medium', status: 'todo', startDate: '2026-12-20', deadline: '2027-01-25', createdAt: '2026-12-19' },
];

const now = Date.now();
const iso = (offsetDays) => {
  const d = new Date(now + offsetDays * 86400000);
  return d.toISOString().slice(0, 10);
};

const tasksFull = tasks.map((t) => ({
  ...t,
  comments: t.id === 't1' ? [
    { id: uid(), userId: 'u3', text: 'Riset sudah selesai, silakan review hasilnya.', createdAt: iso(-2) + 'T09:30:00' },
    { id: uid(), userId: 'u1', text: 'Baik, lanjutkan riset persona berikutnya.', createdAt: iso(-1) + 'T14:10:00' },
  ] : [],
  attachments: t.id === 't1' ? [{ id: uid(), name: 'riset-kegunaan.pdf', size: 204800, type: 'pdf' }] : [],
}));

const activities = [
  { id: uid(), userId: 'u1', text: 'Menambahkan anggota baru: Dimas Rizky', createdAt: iso(-1) + 'T10:00:00' },
  { id: uid(), userId: 'u2', text: 'Memperbarui status tugas "Integrasi pembayaran" menjadi In Progress', createdAt: iso(-1) + 'T09:15:00' },
  { id: uid(), userId: 'u3', text: 'Menambahkan tugas "Desain wireframe" ke proyek Redesign Aplikasi Mobile', createdAt: iso(-1) + 'T08:40:00' },
  { id: uid(), userId: 'u4', text: 'Mengunggah lampiran riset-kegunaan.pdf', createdAt: iso(-2) + 'T16:20:00' },
  { id: uid(), userId: 'u2', text: 'Memberikan komentar pada tugas "Riset pengguna baru"', createdAt: iso(-2) + 'T12:05:00' },
  { id: uid(), userId: 'u1', text: 'Menambahkan anggota baru: Dimas Rizky', createdAt: iso(-3) + 'T11:00:00' },
];

export const seedState = {
  users,
  projects,
  tasks: tasksFull,
  activities,
};
