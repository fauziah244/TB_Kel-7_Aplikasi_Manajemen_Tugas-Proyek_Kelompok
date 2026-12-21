import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { seedState } from '../data/seed';
import { uid } from '../utils/helpers';

const LS_KEY = 'teamflow-state-v1';

const load = () => {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    // ignore
  }
  return seedState;
};

const Ctx = createContext(null);

export function AppProvider({ children }) {
  const [state, setState] = useState(load);

  const [currentUserId, setCurrentUserId] = useState(() => {
    try {
      return localStorage.getItem('teamflow-user');
    } catch (e) {
      return null;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(state));
    } catch (e) {
      // ignore
    }
  }, [state]);

  useEffect(() => {
    try {
      if (currentUserId) {
        localStorage.setItem('teamflow-user', currentUserId);
      } else {
        localStorage.removeItem('teamflow-user');
      }
    } catch (e) {
      // ignore
    }
  }, [currentUserId]);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === currentUserId) || null,
    [state.users, currentUserId]
  );

  const api = {
    state,
    currentUser,

    login: (email, password) => {
      const u = state.users.find(
        (x) => x.email.toLowerCase() === email.toLowerCase()
      );

      if (!u || u.password !== password) return false;

      setCurrentUserId(u.id);
      return true;
    },

    register: (name, email, password, role) => {
      if (
        state.users.some(
          (x) => x.email.toLowerCase() === email.toLowerCase()
        )
      ) {
        return 'Email sudah terdaftar';
      }

      const u = { id: uid(), name, email, password, role };

      setState((s) => ({
        ...s,
        users: [...s.users, u],
      }));

      setCurrentUserId(u.id);
      return null;
    },

    logout: () => setCurrentUserId(null),

    addProject: (data) => {
      const p = {
        id: uid(),
        ...data,
        members: [currentUserId],
      };

      setState((s) => ({
        ...s,
        projects: [p, ...s.projects],
      }));

      return p;
    },

    updateProject: (id, data) =>
      setState((s) => ({
        ...s,
        projects: s.projects.map((p) =>
          p.id === id ? { ...p, ...data } : p
        ),
      })),

    deleteProject: (id) =>
      setState((s) => ({
        ...s,
        projects: s.projects.filter((p) => p.id !== id),
        tasks: s.tasks.filter((t) => t.projectId !== id),
      })),

    addTask: (data) => {
      const t = {
        id: uid(),
        ...data,
        comments: [],
        attachments: [],
      };

      setState((s) => ({
        ...s,
        tasks: [t, ...s.tasks],
      }));

      return t;
    },

    updateTask: (id, data) =>
      setState((s) => ({
        ...s,
        tasks: s.tasks.map((t) =>
          t.id === id ? { ...t, ...data } : t
        ),
      })),

    deleteTask: (id) =>
      setState((s) => ({
        ...s,
        tasks: s.tasks.filter((t) => t.id !== id),
      })),

    addComment: (taskId, text) => {
      if (!currentUser || !text.trim()) return;

      setState((s) => ({
        ...s,
        tasks: s.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                comments: [
                  ...t.comments,
                  {
                    id: uid(),
                    userId: currentUser.id,
                    text: text.trim(),
                    createdAt: new Date().toISOString(),
                  },
                ],
              }
            : t
        ),
      }));
    },

    addAttachment: (taskId, file) => {
      if (!currentUser) return;

      setState((s) => ({
        ...s,
        tasks: s.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                attachments: [
                  ...t.attachments,
                  {
                    id: uid(),
                    name: file.name,
                    size: file.size,
                    type: file.type,
                  },
                ],
              }
            : t
        ),
      }));
    },

    removeAttachment: (taskId, attId) =>
      setState((s) => ({
        ...s,
        tasks: s.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                attachments: t.attachments.filter(
                  (a) => a.id !== attId
                ),
              }
            : t
        ),
      })),

    addMember: (name, email, role) => {
      if (
        state.users.some(
          (x) => x.email.toLowerCase() === email.toLowerCase()
        )
      ) {
        return 'Email sudah terdaftar';
      }

      const u = {
        id: uid(),
        name,
        email,
        password: 'password',
        role,
      };

      setState((s) => ({
        ...s,
        users: [...s.users, u],
      }));

      return null;
    },

    // Menghapus anggota dari proyek tertentu.
    // Akun pengguna dan tugas tetap tersimpan.
    deleteMember: (projectId, userId) => {
      // Mendukung pemanggilan lama deleteMember(id)
      // untuk menghapus akun pengguna dari halaman Members.
      if (userId === undefined) {
        const id = projectId;

        if (id === currentUserId) return;

        setState((s) => ({
          ...s,
          users: s.users.filter((u) => u.id !== id),
          projects: s.projects.map((p) => ({
            ...p,
            members: p.members.filter((m) => m !== id),
          })),
        }));

        return;
      }

      // Hanya ketua yang boleh mengelola anggota proyek.
      if (!currentUser || currentUser.role !== 'lead') return;

      // Mencegah ketua mengeluarkan dirinya sendiri.
      if (userId === currentUserId) return;

      setState((s) => ({
        ...s,
        projects: s.projects.map((p) =>
          p.id === projectId
            ? {
                ...p,
                members: p.members.filter((id) => id !== userId),
              }
            : p
        ),
      }));
    },

    updateProfile: (data) =>
      setState((s) => ({
        ...s,
        users: s.users.map((u) =>
          u.id === currentUserId ? { ...u, ...data } : u
        ),
      })),

    addProjectComment: (projectId, text) => {
      if (!currentUser || !text.trim()) return;

      setState((s) => ({
        ...s,
        projects: s.projects.map((p) =>
          p.id === projectId
            ? {
                ...p,
                discussion: [
                  ...(p.discussion || []),
                  {
                    id: uid(),
                    userId: currentUser.id,
                    text: text.trim(),
                    createdAt: new Date().toISOString(),
                  },
                ],
              }
            : p
        ),
      }));
    },

    addMemberToProject: (projectId, userId) =>
      setState((s) => ({
        ...s,
        projects: s.projects.map((p) =>
          p.id === projectId && !p.members.includes(userId)
            ? {
                ...p,
                members: [...p.members, userId],
              }
            : p
        ),
      })),

    logActivity: (text) => {
      if (!currentUser) return;

      setState((s) => ({
        ...s,
        activities: [
          {
            id: uid(),
            userId: currentUser.id,
            text,
            createdAt: new Date().toISOString(),
          },
          ...s.activities,
        ],
      }));
    },
  };

  return (
    <Ctx.Provider value={api}>
      {children}
    </Ctx.Provider>
  );
}

export const useApp = () => useContext(Ctx);
