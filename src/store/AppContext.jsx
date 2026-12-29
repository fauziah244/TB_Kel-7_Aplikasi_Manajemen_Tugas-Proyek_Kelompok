import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { seedState } from '../data/seed';
import {
  uid,
  NOTIF_DEFAULTS,
  TASK_STATUS,
  PROJECT_STATUS,
  canManageProject,
  isProjectMember,
  canEditTask,
  canDeleteTask,
  canCreateTask,
  projectMemberIds,
} from '../utils/helpers';

const LS_KEY = 'teamflow-state-v2';
const LEGACY_KEY = 'teamflow-state-v1';
const USER_KEY = 'teamflow-user';

const cloneSeed = () => JSON.parse(JSON.stringify(seedState));

const lowerFirst = (text = '') =>
  text ? text.charAt(0).toLowerCase() + text.slice(1) : text;

const inferCategory = (text = '') => {
  if (/komentar|diskusi|mengomentari/i.test(text)) return 'comment';
  if (/proyek|anggota|bergabung/i.test(text)) return 'project';
  return 'task';
};

const normalizeState = (raw, legacy = false) => {
  const source = raw && typeof raw === 'object' ? raw : {};
  const users = (Array.isArray(source.users) ? source.users : []).map((u) => ({
    ...u,
    role: u.role === 'lead' ? 'lead' : 'member',
    notifications: { ...NOTIF_DEFAULTS, ...(u.notifications || {}) },
  }));

  const fallbackOwner = (project) => {
    const memberLead = users.find(
      (u) => u.role === 'lead' && (project.members || []).includes(u.id)
    );
    return (
      project.ownerId ||
      memberLead?.id ||
      users.find((u) => u.role === 'lead')?.id ||
      (project.members || [])[0] ||
      users[0]?.id ||
      ''
    );
  };

  const projects = (Array.isArray(source.projects) ? source.projects : []).map(
    (p) => {
      const ownerId = fallbackOwner(p);
      const members = Array.from(
        new Set([...(Array.isArray(p.members) ? p.members : []), ownerId].filter(Boolean))
      );
      return {
        ...p,
        description: p.description || '',
        status: PROJECT_STATUS[p.status] ? p.status : 'active',
        ownerId,
        members,
        discussion: Array.isArray(p.discussion) ? p.discussion : [],
        createdAt: p.createdAt || new Date().toISOString(),
      };
    }
  );

  const tasks = (Array.isArray(source.tasks) ? source.tasks : []).map((t) => {
    const fallbackCompletedAt =
      t.status === 'done'
        ? t.deadline
          ? `${t.deadline}T12:00:00`
          : t.createdAt || new Date().toISOString()
        : null;
    return {
      ...t,
      description: t.description || '',
      priority: ['low', 'medium', 'high'].includes(t.priority) ? t.priority : 'medium',
      status: TASK_STATUS[t.status] ? t.status : 'todo',
      comments: Array.isArray(t.comments) ? t.comments : [],
      attachments: Array.isArray(t.attachments) ? t.attachments : [],
      completedAt:
        t.status === 'done' ? t.completedAt || fallbackCompletedAt : null,
    };
  });

  const activities = (Array.isArray(source.activities) ? source.activities : []).map(
    (a) => {
      const text = legacy ? lowerFirst(a.text || '') : a.text || '';
      return {
        ...a,
        text,
        category: a.category || inferCategory(text),
        createdAt: a.createdAt || new Date().toISOString(),
      };
    }
  );

  return { version: 2, users, projects, tasks, activities };
};

const loadState = () => {
  try {
    const current = localStorage.getItem(LS_KEY);
    if (current) return normalizeState(JSON.parse(current));
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy) return normalizeState(JSON.parse(legacy), true);
  } catch (e) {
    // Data rusak atau localStorage tidak tersedia: kembali ke data contoh.
  }
  return cloneSeed();
};

const readInitialUserId = () => {
  try {
    return (
      localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY) || null
    );
  } catch (e) {
    return null;
  }
};

const persistSession = (id, remember = true) => {
  try {
    localStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(USER_KEY);
    if (id) {
      (remember ? localStorage : sessionStorage).setItem(USER_KEY, id);
    }
  } catch (e) {
    // abaikan jika penyimpanan browser tidak tersedia
  }
};

const makeActivity = ({ userId, text, category = 'task', projectId, taskId }) => ({
  id: uid(),
  userId,
  text,
  category,
  projectId,
  taskId,
  createdAt: new Date().toISOString(),
});

const Ctx = createContext(null);

export function AppProvider({ children }) {
  const [state, setState] = useState(loadState);
  const [currentUserId, setCurrentUserId] = useState(readInitialUserId);
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());

  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(state));
    } catch (e) {
      // Penyimpanan penuh atau diblokir: aplikasi tetap berjalan di memori.
    }
  }, [state]);

  useEffect(
    () => () => {
      timers.current.forEach((timer) => clearTimeout(timer));
    },
    []
  );

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
  }, []);

  const toast = useCallback((message, tone = 'success') => {
    const id = uid();
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    const timer = setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
      timers.current.delete(id);
    }, 4000);
    timers.current.set(id, timer);
  }, []);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === currentUserId) || null,
    [state.users, currentUserId]
  );

  const api = {
    state,
    currentUser,
    toasts,
    toast,
    dismissToast,

    // -------------------- Autentikasi --------------------
    login: (email, password, remember = false) => {
      const u = state.users.find(
        (x) => x.email.toLowerCase() === String(email).trim().toLowerCase()
      );
      if (!u || u.password !== password) return false;
      setCurrentUserId(u.id);
      persistSession(u.id, remember);
      return true;
    },

    register: (name, email, password, role) => {
      const cleanEmail = String(email).trim().toLowerCase();
      if (state.users.some((x) => x.email.toLowerCase() === cleanEmail)) {
        return 'Email sudah terdaftar. Gunakan email lain atau masuk.';
      }
      const u = {
        id: uid(),
        name: String(name).trim(),
        email: cleanEmail,
        password,
        role: role === 'lead' ? 'lead' : 'member',
        notifications: { ...NOTIF_DEFAULTS },
      };
      setState((s) => ({ ...s, users: [...s.users, u] }));
      setCurrentUserId(u.id);
      persistSession(u.id, true);
      return null;
    },

    logout: () => {
      setCurrentUserId(null);
      persistSession(null);
    },

    // -------------------- Proyek --------------------
    addProject: (data) => {
      if (!currentUser || currentUser.role !== 'lead') {
        toast('Hanya ketua proyek yang dapat membuat proyek.', 'error');
        return null;
      }
      const project = {
        ...data,
        id: uid(),
        name: String(data.name || '').trim(),
        description: String(data.description || '').trim(),
        status: data.status || 'active',
        ownerId: currentUser.id,
        members: [currentUser.id],
        discussion: [],
        createdAt: new Date().toISOString(),
      };
      const activity = makeActivity({
        userId: currentUser.id,
        text: `membuat proyek "${project.name}"`,
        category: 'project',
        projectId: project.id,
      });
      setState((s) => ({
        ...s,
        projects: [project, ...s.projects],
        activities: [activity, ...s.activities],
      }));
      toast('Proyek berhasil dibuat.');
      return project;
    },

    updateProject: (id, data) => {
      const project = state.projects.find((p) => p.id === id);
      if (!project || !canManageProject(currentUser, project)) {
        toast('Anda tidak memiliki akses untuk mengubah proyek ini.', 'error');
        return 'forbidden';
      }
      const updated = {
        ...project,
        ...data,
        name: String(data.name ?? project.name).trim(),
        description: String(data.description ?? project.description ?? '').trim(),
      };
      const statusChanged = data.status && data.status !== project.status;
      const activity = makeActivity({
        userId: currentUser.id,
        text: statusChanged
          ? `memperbarui status proyek "${updated.name}" menjadi ${PROJECT_STATUS[updated.status].label}`
          : `memperbarui proyek "${updated.name}"`,
        category: 'project',
        projectId: project.id,
      });
      setState((s) => ({
        ...s,
        projects: s.projects.map((p) => (p.id === id ? updated : p)),
        activities: [activity, ...s.activities],
      }));
      toast('Perubahan proyek disimpan.');
      return null;
    },

    deleteProject: (id) => {
      const project = state.projects.find((p) => p.id === id);
      if (!project || !canManageProject(currentUser, project)) {
        toast('Anda tidak memiliki akses untuk menghapus proyek ini.', 'error');
        return 'forbidden';
      }
      const activity = makeActivity({
        userId: currentUser.id,
        text: `menghapus proyek "${project.name}"`,
        category: 'project',
      });
      setState((s) => ({
        ...s,
        projects: s.projects.filter((p) => p.id !== id),
        tasks: s.tasks.filter((t) => t.projectId !== id),
        activities: [activity, ...s.activities.filter((a) => a.projectId !== id)],
      }));
      toast('Proyek beserta tugas di dalamnya telah dihapus.');
      return null;
    },

    // -------------------- Tugas --------------------
    addTask: (data) => {
      const project = state.projects.find((p) => p.id === data.projectId);
      if (!project || !canCreateTask(currentUser, project)) {
        toast('Anda tidak dapat menambahkan tugas di proyek ini.', 'error');
        return null;
      }
      if (!projectMemberIds(project).includes(data.assigneeId)) {
        toast('Penanggung jawab harus anggota proyek yang dipilih.', 'error');
        return null;
      }
      const task = {
        ...data,
        id: uid(),
        title: String(data.title || '').trim(),
        description: String(data.description || '').trim(),
        creatorId: currentUser.id,
        comments: [],
        attachments: [],
        createdAt: new Date().toISOString(),
        completedAt: data.status === 'done' ? new Date().toISOString() : null,
      };
      const activity = makeActivity({
        userId: currentUser.id,
        text: `menambahkan tugas "${task.title}" ke proyek "${project.name}"`,
        category: 'task',
        projectId: project.id,
        taskId: task.id,
      });
      setState((s) => ({
        ...s,
        tasks: [task, ...s.tasks],
        activities: [activity, ...s.activities],
      }));
      toast('Tugas berhasil ditambahkan.');
      return task;
    },

    updateTask: (id, data) => {
      const task = state.tasks.find((t) => t.id === id);
      const project = task
        ? state.projects.find((p) => p.id === task.projectId)
        : null;
      if (!task || !project) return 'notfound';
      if (!canEditTask(currentUser, task, project)) {
        toast('Anda tidak memiliki akses untuk mengubah tugas ini.', 'error');
        return 'forbidden';
      }
      const updated = {
        ...task,
        ...data,
        title: String(data.title ?? task.title).trim(),
        description: String(data.description ?? task.description ?? '').trim(),
      };
      if (data.status && data.status !== task.status) {
        updated.completedAt =
          data.status === 'done' ? new Date().toISOString() : null;
      }
      const statusChanged = data.status && data.status !== task.status;
      const activity = makeActivity({
        userId: currentUser.id,
        text: statusChanged
          ? `memperbarui status tugas "${task.title}" menjadi ${TASK_STATUS[updated.status].label}`
          : `memperbarui tugas "${task.title}"`,
        category: 'task',
        projectId: project.id,
        taskId: task.id,
      });
      setState((s) => ({
        ...s,
        tasks: s.tasks.map((t) => (t.id === id ? updated : t)),
        activities: [activity, ...s.activities],
      }));
      toast('Perubahan tugas disimpan.');
      return null;
    },

    updateTaskStatus: (id, status) => {
      const task = state.tasks.find((t) => t.id === id);
      const project = task
        ? state.projects.find((p) => p.id === task.projectId)
        : null;
      if (!task || !project) return 'notfound';
      if (!currentUser || !isProjectMember(currentUser, project)) {
        toast('Hanya anggota proyek yang dapat memperbarui status tugas.', 'error');
        return 'forbidden';
      }
      if (task.status === status) return null;
      const updated = {
        ...task,
        status,
        completedAt: status === 'done' ? new Date().toISOString() : null,
      };
      const text =
        status === 'done'
          ? `menandai tugas "${task.title}" sebagai Selesai`
          : status === 'inprogress'
            ? `memulai pengerjaan tugas "${task.title}"`
            : `mengembalikan tugas "${task.title}" ke Belum Dimulai`;
      const activity = makeActivity({
        userId: currentUser.id,
        text,
        category: 'task',
        projectId: project.id,
        taskId: task.id,
      });
      setState((s) => ({
        ...s,
        tasks: s.tasks.map((t) => (t.id === id ? updated : t)),
        activities: [activity, ...s.activities],
      }));
      toast(`Status tugas diperbarui: ${TASK_STATUS[status].label}.`);
      return null;
    },

    deleteTask: (id) => {
      const task = state.tasks.find((t) => t.id === id);
      const project = task
        ? state.projects.find((p) => p.id === task.projectId)
        : null;
      if (!task || !project) return 'notfound';
      if (!canDeleteTask(currentUser, task, project)) {
        toast('Anda tidak memiliki akses untuk menghapus tugas ini.', 'error');
        return 'forbidden';
      }
      const activity = makeActivity({
        userId: currentUser.id,
        text: `menghapus tugas "${task.title}"`,
        category: 'task',
        projectId: project.id,
      });
      setState((s) => ({
        ...s,
        tasks: s.tasks.filter((t) => t.id !== id),
        activities: [activity, ...s.activities],
      }));
      toast('Tugas berhasil dihapus.');
      return null;
    },

    addComment: (taskId, text) => {
      const clean = String(text || '').trim();
      const task = state.tasks.find((t) => t.id === taskId);
      const project = task
        ? state.projects.find((p) => p.id === task.projectId)
        : null;
      if (
        !clean ||
        !currentUser ||
        !task ||
        !project ||
        !isProjectMember(currentUser, project)
      ) {
        return false;
      }
      const comment = {
        id: uid(),
        userId: currentUser.id,
        text: clean,
        createdAt: new Date().toISOString(),
      };
      const activity = makeActivity({
        userId: currentUser.id,
        text: `mengomentari tugas "${task.title}"`,
        category: 'comment',
        projectId: project.id,
        taskId: task.id,
      });
      setState((s) => ({
        ...s,
        tasks: s.tasks.map((t) =>
          t.id === taskId ? { ...t, comments: [...t.comments, comment] } : t
        ),
        activities: [activity, ...s.activities],
      }));
      return true;
    },

    addAttachment: (taskId, file) => {
      const task = state.tasks.find((t) => t.id === taskId);
      const project = task
        ? state.projects.find((p) => p.id === task.projectId)
        : null;
      if (
        !currentUser ||
        !task ||
        !project ||
        !isProjectMember(currentUser, project)
      ) {
        toast('Anda tidak dapat menambahkan lampiran pada tugas ini.', 'error');
        return false;
      }
      const attachment = {
        id: uid(),
        name: file.name,
        size: file.size,
        type: file.type || 'application/octet-stream',
      };
      const activity = makeActivity({
        userId: currentUser.id,
        text: `mengunggah lampiran ${file.name} pada tugas "${task.title}"`,
        category: 'task',
        projectId: project.id,
        taskId: task.id,
      });
      setState((s) => ({
        ...s,
        tasks: s.tasks.map((t) =>
          t.id === taskId
            ? { ...t, attachments: [...t.attachments, attachment] }
            : t
        ),
        activities: [activity, ...s.activities],
      }));
      toast('Lampiran berhasil ditambahkan.');
      return true;
    },

    removeAttachment: (taskId, attId) => {
      const task = state.tasks.find((t) => t.id === taskId);
      const project = task
        ? state.projects.find((p) => p.id === task.projectId)
        : null;
      if (
        !currentUser ||
        !task ||
        !project ||
        !isProjectMember(currentUser, project)
      ) {
        toast('Anda tidak dapat menghapus lampiran ini.', 'error');
        return;
      }
      setState((s) => ({
        ...s,
        tasks: s.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                attachments: t.attachments.filter((a) => a.id !== attId),
              }
            : t
        ),
      }));
      toast('Lampiran dihapus.');
    },

    // -------------------- Anggota & akun --------------------
    addMember: (name, email, role, password = 'password') => {
      if (!currentUser || currentUser.role !== 'lead') {
        return 'Hanya ketua proyek yang dapat menambah akun anggota.';
      }
      const cleanEmail = String(email || '').trim().toLowerCase();
      if (
        state.users.some((x) => x.email.toLowerCase() === cleanEmail)
      ) {
        return 'Email sudah terdaftar. Gunakan email lain.';
      }
      if (!String(password || '').trim() || String(password).length < 6) {
        return 'Kata sandi awal minimal 6 karakter.';
      }
      const u = {
        id: uid(),
        name: String(name || '').trim(),
        email: cleanEmail,
        password,
        role: role === 'lead' ? 'lead' : 'member',
        notifications: { ...NOTIF_DEFAULTS },
      };
      const activity = makeActivity({
        userId: currentUser.id,
        text: `menambahkan akun anggota baru: ${u.name}`,
        category: 'project',
      });
      setState((s) => ({
        ...s,
        users: [...s.users, u],
        activities: [activity, ...s.activities],
      }));
      toast('Akun anggota berhasil ditambahkan.');
      return null;
    },

    deleteUser: (userId) => {
      if (!currentUser || currentUser.role !== 'lead') {
        return 'Hanya ketua proyek yang dapat menghapus akun.';
      }
      if (userId === currentUserId) {
        return 'Anda tidak dapat menghapus akun yang sedang digunakan.';
      }
      const target = state.users.find((u) => u.id === userId);
      if (!target) return 'Anggota tidak ditemukan.';
      const activity = makeActivity({
        userId: currentUser.id,
        text: `menghapus akun anggota ${target.name}`,
        category: 'project',
      });
      setState((s) => ({
        ...s,
        users: s.users.filter((u) => u.id !== userId),
        projects: s.projects.map((p) => {
          const wasOwner = p.ownerId === userId;
          const members = (p.members || []).filter((m) => m !== userId);
          if (wasOwner) {
            return {
              ...p,
              ownerId: currentUserId,
              members: Array.from(new Set([currentUserId, ...members])),
            };
          }
          return { ...p, members };
        }),
        tasks: s.tasks.map((t) =>
          t.assigneeId === userId ? { ...t, assigneeId: '' } : t
        ),
        activities: [activity, ...s.activities],
      }));
      toast('Akun anggota dihapus. Tugas terkait menjadi belum ditugaskan.');
      return null;
    },

    removeProjectMember: (projectId, userId) => {
      const project = state.projects.find((p) => p.id === projectId);
      if (!project || !canManageProject(currentUser, project)) {
        return 'Anda tidak dapat mengelola anggota proyek ini.';
      }
      if (userId === project.ownerId) {
        return 'Ketua proyek tidak dapat dikeluarkan dari proyeknya sendiri.';
      }
      const target = state.users.find((u) => u.id === userId);
      if (!target) return 'Anggota tidak ditemukan.';
      const activity = makeActivity({
        userId: currentUser.id,
        text: `mengeluarkan ${target.name} dari proyek "${project.name}"`,
        category: 'project',
        projectId: project.id,
      });
      setState((s) => ({
        ...s,
        projects: s.projects.map((p) =>
          p.id === projectId
            ? { ...p, members: (p.members || []).filter((m) => m !== userId) }
            : p
        ),
        tasks: s.tasks.map((t) =>
          t.projectId === projectId && t.assigneeId === userId
            ? { ...t, assigneeId: '' }
            : t
        ),
        activities: [activity, ...s.activities],
      }));
      toast(`${target.name} dikeluarkan dari proyek.`);
      return null;
    },

    addMemberToProject: (projectId, userId) => {
      const project = state.projects.find((p) => p.id === projectId);
      if (!project || !canManageProject(currentUser, project)) {
        return 'Anda tidak dapat mengelola anggota proyek ini.';
      }
      const target = state.users.find((u) => u.id === userId);
      if (!target) return 'Anggota tidak ditemukan.';
      if ((project.members || []).includes(userId)) {
        return 'Anggota sudah tergabung dalam proyek ini.';
      }
      const activity = makeActivity({
        userId: currentUser.id,
        text: `menambahkan ${target.name} ke proyek "${project.name}"`,
        category: 'project',
        projectId: project.id,
      });
      setState((s) => ({
        ...s,
        projects: s.projects.map((p) =>
          p.id === projectId && !p.members.includes(userId)
            ? { ...p, members: [...p.members, userId] }
            : p
        ),
        activities: [activity, ...s.activities],
      }));
      toast(`${target.name} ditambahkan ke proyek.`);
      return null;
    },

    // -------------------- Profil --------------------
    updateProfile: (data) => {
      if (!currentUser) return 'Sesi berakhir. Silakan masuk kembali.';
      if (data.email !== undefined) {
        const cleanEmail = String(data.email).trim().toLowerCase();
        if (
          state.users.some(
            (u) =>
              u.id !== currentUser.id &&
              u.email.toLowerCase() === cleanEmail
          )
        ) {
          return 'Email sudah digunakan oleh akun lain.';
        }
      }
      const patch = { ...data };
      if (patch.name !== undefined) patch.name = String(patch.name).trim();
      if (patch.email !== undefined) patch.email = String(patch.email).trim();
      if (patch.notifications !== undefined) {
        patch.notifications = {
          ...NOTIF_DEFAULTS,
          ...(currentUser.notifications || {}),
          ...patch.notifications,
        };
      }
      setState((s) => ({
        ...s,
        users: s.users.map((u) =>
          u.id === currentUser.id ? { ...u, ...patch } : u
        ),
      }));
      return null;
    },

    // -------------------- Diskusi proyek --------------------
    addProjectComment: (projectId, text) => {
      const clean = String(text || '').trim();
      const project = state.projects.find((p) => p.id === projectId);
      if (
        !clean ||
        !currentUser ||
        !project ||
        !isProjectMember(currentUser, project)
      ) {
        return false;
      }
      const comment = {
        id: uid(),
        userId: currentUser.id,
        text: clean,
        createdAt: new Date().toISOString(),
      };
      const activity = makeActivity({
        userId: currentUser.id,
        text: `mengomentari diskusi proyek "${project.name}"`,
        category: 'comment',
        projectId: project.id,
      });
      setState((s) => ({
        ...s,
        projects: s.projects.map((p) =>
          p.id === projectId
            ? { ...p, discussion: [...(p.discussion || []), comment] }
            : p
        ),
        activities: [activity, ...s.activities],
      }));
      return true;
    },

    logActivity: (text, meta = {}) => {
      if (!currentUser) return;
      const activity = makeActivity({
        userId: currentUser.id,
        text,
        category: meta.category || 'task',
        projectId: meta.projectId,
        taskId: meta.taskId,
      });
      setState((s) => ({
        ...s,
        activities: [activity, ...s.activities],
      }));
    },

    // -------------------- Data demo --------------------
    resetData: () => {
      const fresh = cloneSeed();
      setState(fresh);
      setCurrentUserId(null);
      persistSession(null);
      toast('Data demo berhasil dikembalikan ke kondisi awal.', 'info');
    },
  };

  return (
    <Ctx.Provider value={api}>
      {children}
      <div className="toast-stack" aria-live="polite" aria-atomic="false">
        {toasts.map((t) => {
          const Icon =
            t.tone === 'error'
              ? AlertCircle
              : t.tone === 'info'
                ? Info
                : CheckCircle2;
          return (
            <div
              key={t.id}
              className={`toast toast-${t.tone}`}
              role={t.tone === 'error' ? 'alert' : 'status'}
            >
              <Icon size={18} />
              <span>{t.message}</span>
              <button
                type="button"
                className="toast-close"
                onClick={() => dismissToast(t.id)}
                aria-label="Tutup notifikasi"
              >
                <X size={15} />
              </button>
            </div>
          );
        })}
      </div>
    </Ctx.Provider>
  );
}

export const useApp = () => useContext(Ctx);
