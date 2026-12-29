import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  ListTodo,
  Users,
  CalendarDays,
  BarChart3,
  Settings,
  LogOut,
  Menu as MenuIcon,
  Search,
  Bell,
  Folder,
  ListChecks,
  AlertCircle,
  ChevronDown,
  UserCog,
  HelpCircle,
  Check,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { Avatar, Badge, Modal } from './ui';
import { GuideModal } from './Guide';
import {
  timeAgo,
  fmtDate,
  deadlineInfo,
  isProjectMember,
  ROLE_LABEL,
  NOTIF_DEFAULTS,
  ROLE_BADGE,
} from '../utils/helpers';

const MENU_GROUPS = [
  {
    label: 'Utama',
    items: [
      { path: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
      { path: '/projects', label: 'Proyek', icon: FolderKanban },
      { path: '/tasks', label: 'Tugas', icon: ListTodo },
      { path: '/calendar', label: 'Kalender', icon: CalendarDays },
    ],
  },
  {
    label: 'Tim & Analitik',
    items: [
      { path: '/members', label: 'Anggota Tim', icon: Users },
      { path: '/reports', label: 'Laporan', icon: BarChart3 },
    ],
  },
  {
    label: 'Akun',
    items: [{ path: '/settings', label: 'Pengaturan', icon: Settings }],
  },
];

const isMenuActive = (pathname, item) =>
  item.end
    ? pathname === item.path
    : pathname === item.path || pathname.startsWith(`${item.path}/`);

const pageTitle = (pathname) => {
  if (pathname === '/') return 'Dashboard';
  if (pathname === '/projects') return 'Proyek';
  if (/^\/projects\/[^/]+$/.test(pathname)) return 'Detail Proyek';
  if (pathname === '/tasks') return 'Tugas';
  if (pathname === '/tasks/new') return 'Tambah Tugas';
  if (/^\/tasks\/[^/]+\/edit$/.test(pathname)) return 'Edit Tugas';
  if (/^\/tasks\/[^/]+$/.test(pathname)) return 'Detail Tugas';
  if (pathname === '/members') return 'Anggota Tim';
  if (pathname === '/calendar') return 'Kalender';
  if (pathname === '/reports') return 'Laporan Progres';
  if (pathname === '/settings') return 'Pengaturan';
  return 'TeamFlow';
};

const Sidebar = ({
  collapsed,
  open,
  onNavigate,
  onOpenGuide,
  onRequestLogout,
}) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { currentUser } = useApp();

  const go = (path) => {
    navigate(path);
    onNavigate?.();
  };

  return (
    <aside
      className={`sidebar ${collapsed ? 'collapsed' : ''} ${open ? 'open' : ''}`}
      aria-label="Navigasi utama"
    >
      <div className="sidebar-logo">
        <div className="logo-mark">
          <FolderKanban size={22} />
        </div>
        <div className="logo-text">
          <div className="logo-name">TeamFlow</div>
          <div className="logo-tag">Tugas &amp; Proyek</div>
        </div>
      </div>

      <nav className="sidebar-menu">
        {MENU_GROUPS.map((group) => (
          <div key={group.label}>
            <div className="menu-section">{group.label}</div>
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = isMenuActive(pathname, item);
              return (
                <button
                  type="button"
                  key={item.path}
                  className={`menu-item ${active ? 'active' : ''}`}
                  onClick={() => go(item.path)}
                  title={collapsed ? item.label : undefined}
                  aria-current={active ? 'page' : undefined}
                >
                  <Icon size={18} />
                  <span className="menu-label">{item.label}</span>
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button
          type="button"
          className="menu-item"
          onClick={onOpenGuide}
          title={collapsed ? 'Panduan Penggunaan' : undefined}
        >
          <HelpCircle size={18} />
          <span className="menu-label">Panduan Penggunaan</span>
        </button>
        <button
          type="button"
          className="menu-item"
          onClick={onRequestLogout}
          title={collapsed ? 'Keluar' : undefined}
        >
          <LogOut size={18} />
          <span className="menu-label">Keluar</span>
        </button>
        {!collapsed && currentUser && (
          <div className="sidebar-user">
            <Avatar name={currentUser.name} size="sm" />
            <div style={{ minWidth: 0 }}>
              <div className="sidebar-user-name">{currentUser.name}</div>
              <div className="sidebar-user-role">
                {ROLE_LABEL[currentUser.role] || 'Pengguna'}
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

const Topbar = ({
  title,
  onToggleSidebar,
  collapsed,
  onOpenGuide,
  onRequestLogout,
}) => {
  const { currentUser, state } = useApp();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [lastReadAt, setLastReadAt] = useState('');

  const searchRef = useRef(null);
  const searchInputRef = useRef(null);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    try {
      setLastReadAt(
        localStorage.getItem(`teamflow-notif-read-${currentUser?.id || 'guest'}`) || ''
      );
    } catch (e) {
      setLastReadAt('');
    }
  }, [currentUser?.id]);

  useEffect(() => {
    const onKey = (e) => {
      const el = document.activeElement;
      const typing =
        el &&
        (['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName) || el.isContentEditable);
      if (e.key === '/' && !typing) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const onDown = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const query = q.trim().toLowerCase();
  const results = useMemo(() => {
    if (!query) return null;
    const projectName = (id) => state.projects.find((p) => p.id === id)?.name || '';
    return {
      projects: state.projects
        .filter(
          (p) =>
            p.name.toLowerCase().includes(query) ||
            (p.description || '').toLowerCase().includes(query)
        )
        .slice(0, 4),
      tasks: state.tasks
        .filter(
          (t) =>
            t.title.toLowerCase().includes(query) ||
            (t.description || '').toLowerCase().includes(query) ||
            projectName(t.projectId).toLowerCase().includes(query)
        )
        .slice(0, 5),
      members: state.users
        .filter(
          (u) =>
            u.name.toLowerCase().includes(query) ||
            u.email.toLowerCase().includes(query)
        )
        .slice(0, 3),
    };
  }, [query, state.projects, state.tasks, state.users]);

  const totalResults = results
    ? results.projects.length + results.tasks.length + results.members.length
    : 0;

  const closePanels = () => {
    setSearchOpen(false);
    setNotifOpen(false);
    setProfileOpen(false);
  };

  const openResult = (path) => {
    navigate(path);
    setQ('');
    closePanels();
  };

  const notifPrefs = { ...NOTIF_DEFAULTS, ...(currentUser?.notifications || {}) };
  const visibleActivities = state.activities.filter(
    (a) => notifPrefs[a.category || 'task'] !== false
  );

  const urgentTasks = state.tasks
    .filter((t) => {
      if (t.status === 'done' || !t.deadline) return false;
      const info = deadlineInfo(t.deadline);
      if (!info || info.days > 3) return false;
      const project = state.projects.find((p) => p.id === t.projectId);
      return isProjectMember(currentUser, project);
    })
    .sort((a, b) => a.deadline.localeCompare(b.deadline))
    .slice(0, 4);

  const unreadCount = visibleActivities.filter((a) => {
    if (!lastReadAt) return true;
    return new Date(a.createdAt).getTime() > new Date(lastReadAt).getTime();
  }).length;

  const markAllRead = () => {
    const now = new Date().toISOString();
    setLastReadAt(now);
    try {
      localStorage.setItem(`teamflow-notif-read-${currentUser?.id || 'guest'}`, now);
    } catch (e) {
      // abaikan
    }
  };

  return (
    <header className="topbar">
      <button
        type="button"
        className="icon-btn topbar-menu-btn"
        onClick={onToggleSidebar}
        aria-label={collapsed ? 'Buka sidebar' : 'Tutup sidebar'}
      >
        <span className="desktop-toggle-icon">
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </span>
        <span className="mobile-toggle-icon">
          <MenuIcon size={18} />
        </span>
      </button>

      <h1 className="topbar-title">{title}</h1>

      <div className="topbar-search" ref={searchRef}>
        <Search size={16} aria-hidden="true" />
        <input
          ref={searchInputRef}
          placeholder="Cari proyek, tugas, atau anggota..."
          aria-label="Cari proyek, tugas, atau anggota"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setSearchOpen(true);
          }}
          onFocus={() => setSearchOpen(true)}
        />
        <kbd className="search-kbd">/</kbd>

        {searchOpen && results && (
          <div className="search-dropdown" role="listbox" aria-label="Hasil pencarian">
            {totalResults === 0 && (
              <div className="search-empty">
                <Search size={20} />
                <div>
                  <b>Tidak ada hasil untuk &ldquo;{q.trim()}&rdquo;</b>
                  <div className="muted small">
                    Coba kata kunci lain, misalnya nama proyek atau anggota.
                  </div>
                </div>
              </div>
            )}

            {results.projects.length > 0 && (
              <div className="search-group">
                <div className="search-group-title">Proyek</div>
                {results.projects.map((p) => (
                  <button
                    type="button"
                    key={p.id}
                    className="search-item"
                    onClick={() => openResult(`/projects/${p.id}`)}
                  >
                    <span className="search-item-icon">
                      <Folder size={16} />
                    </span>
                    <span className="search-item-main">
                      <b>{p.name}</b>
                      <span className="muted small">{p.description || 'Tanpa deskripsi'}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}

            {results.tasks.length > 0 && (
              <div className="search-group">
                <div className="search-group-title">Tugas</div>
                {results.tasks.map((t) => {
                  const project = state.projects.find((p) => p.id === t.projectId);
                  return (
                    <button
                      type="button"
                      key={t.id}
                      className="search-item"
                      onClick={() => openResult(`/tasks/${t.id}`)}
                    >
                      <span className="search-item-icon">
                        <ListChecks size={16} />
                      </span>
                      <span className="search-item-main">
                        <b>{t.title}</b>
                        <span className="muted small">
                          {project?.name || 'Tanpa proyek'} &middot; {fmtDate(t.deadline)}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {results.members.length > 0 && (
              <div className="search-group">
                <div className="search-group-title">Anggota</div>
                {results.members.map((u) => (
                  <button
                    type="button"
                    key={u.id}
                    className="search-item"
                    onClick={() => openResult('/members')}
                  >
                    <Avatar name={u.name} size="sm" />
                    <span className="search-item-main">
                      <b>{u.name}</b>
                      <span className="muted small">{u.email}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="topbar-actions">
        <button
          type="button"
          className="icon-btn"
          onClick={onOpenGuide}
          aria-label="Buka panduan penggunaan"
          title="Panduan penggunaan"
        >
          <HelpCircle size={18} />
        </button>

        <div className="dropdown" ref={notifRef}>
          <button
            type="button"
            className="icon-btn"
            onClick={() => {
              setNotifOpen((v) => !v);
              setProfileOpen(false);
            }}
            aria-label={`Notifikasi${unreadCount ? `, ${unreadCount} belum dibaca` : ''}`}
            aria-expanded={notifOpen}
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="dot">{unreadCount > 9 ? '9+' : unreadCount}</span>
            )}
          </button>

          {notifOpen && (
            <div className="dropdown-menu notif-menu">
              <div className="dropdown-header">
                <div>
                  <b>Notifikasi</b>
                  <div className="muted small">
                    {unreadCount > 0
                      ? `${unreadCount} aktivitas belum dibaca`
                      : 'Semua aktivitas sudah dibaca'}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={markAllRead}
                  disabled={unreadCount === 0}
                >
                  <Check size={14} /> Tandai dibaca
                </button>
              </div>
              <div className="dropdown-sep" />

              {urgentTasks.length > 0 && (
                <>
                  <div className="dropdown-section-title">Tenggat mendesak</div>
                  {urgentTasks.map((t) => {
                    const info = deadlineInfo(t.deadline);
                    return (
                      <button
                        type="button"
                        key={t.id}
                        className="dropdown-item notif-item"
                        onClick={() => {
                          closePanels();
                          navigate(`/tasks/${t.id}`);
                        }}
                      >
                        <AlertCircle size={15} />
                        <span className="notif-item-main">
                          <b>{t.title}</b>
                          <span className={`badge b-${info?.tone === 'danger' ? 'danger' : 'warning'}`}>
                            {info?.label}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                  <div className="dropdown-sep" />
                </>
              )}

              <div className="dropdown-section-title">Aktivitas terbaru</div>
              {visibleActivities.slice(0, 6).map((a) => {
                const u = state.users.find((x) => x.id === a.userId);
                return (
                  <button
                    type="button"
                    key={a.id}
                    className="dropdown-item notif-item"
                    onClick={() => {
                      if (a.taskId) {
                        closePanels();
                        navigate(`/tasks/${a.taskId}`);
                      } else if (a.projectId) {
                        closePanels();
                        navigate(`/projects/${a.projectId}`);
                      }
                    }}
                  >
                    <Avatar name={u?.name || '?'} size="sm" />
                    <span className="notif-item-main">
                      <span className="small">
                        <b>{u?.name || 'Pengguna'}</b> {a.text}
                      </span>
                      <span className="muted small">{timeAgo(a.createdAt)}</span>
                    </span>
                  </button>
                );
              })}
              {visibleActivities.length === 0 && (
                <div className="dropdown-empty">
                  Belum ada notifikasi sesuai preferensi Anda.
                </div>
              )}
              <div className="dropdown-sep" />
              <button
                type="button"
                className="dropdown-item dropdown-footer-item"
                onClick={() => {
                  closePanels();
                  navigate('/settings');
                }}
              >
                <Settings size={15} /> Atur preferensi notifikasi
              </button>
            </div>
          )}
        </div>

        <div className="dropdown" ref={profileRef}>
          <button
            type="button"
            className="profile-btn"
            onClick={() => {
              setProfileOpen((v) => !v);
              setNotifOpen(false);
            }}
            aria-label="Menu profil"
            aria-expanded={profileOpen}
          >
            <Avatar name={currentUser?.name || '?'} />
            <span className="profile-info">
              <span className="profile-name">{currentUser?.name}</span>
              <span className="profile-role">
                {ROLE_LABEL[currentUser?.role] || 'Pengguna'}
              </span>
            </span>
            <ChevronDown size={16} />
          </button>

          {profileOpen && (
            <div className="dropdown-menu">
              <div className="dropdown-profile">
                <Avatar name={currentUser?.name || '?'} size="lg" />
                <div style={{ minWidth: 0 }}>
                  <b>{currentUser?.name}</b>
                  <div className="muted small" style={{ wordBreak: 'break-all' }}>
                    {currentUser?.email}
                  </div>
                  <Badge cls={ROLE_BADGE[currentUser?.role] || 'b-neutral'}>
                    {ROLE_LABEL[currentUser?.role] || 'Pengguna'}
                  </Badge>
                </div>
              </div>
              <div className="dropdown-sep" />
              <button
                type="button"
                className="dropdown-item"
                onClick={() => {
                  closePanels();
                  navigate('/settings');
                }}
              >
                <UserCog size={15} /> Profil &amp; Pengaturan
              </button>
              <button
                type="button"
                className="dropdown-item"
                onClick={() => {
                  closePanels();
                  onOpenGuide();
                }}
              >
                <HelpCircle size={15} /> Panduan Penggunaan
              </button>
              <div className="dropdown-sep" />
              <button
                type="button"
                className="dropdown-item dropdown-item-danger"
                onClick={() => {
                  closePanels();
                  onRequestLogout();
                }}
              >
                <LogOut size={15} /> Keluar
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export const Layout = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { logout } = useApp();
  const title = pageTitle(pathname);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  const toggleSidebar = () => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(max-width: 900px)').matches
    ) {
      setDrawerOpen((o) => !o);
    } else {
      setCollapsed((c) => !c);
    }
  };

  const confirmLogout = () => {
    setLogoutOpen(false);
    logout();
    navigate('/login');
  };

  return (
    <div className="shell">
      <Sidebar
        collapsed={collapsed}
        open={drawerOpen}
        onNavigate={() => setDrawerOpen(false)}
        onOpenGuide={() => setGuideOpen(true)}
        onRequestLogout={() => setLogoutOpen(true)}
      />
      {drawerOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />
      )}
      <div className={`main ${collapsed ? 'collapsed' : ''}`}>
        <Topbar
          title={title}
          collapsed={collapsed}
          onToggleSidebar={toggleSidebar}
          onOpenGuide={() => setGuideOpen(true)}
          onRequestLogout={() => setLogoutOpen(true)}
        />
        <main className="content">{children}</main>
      </div>

      {guideOpen && <GuideModal onClose={() => setGuideOpen(false)} />}

      {logoutOpen && (
        <Modal
          title="Keluar dari TeamFlow?"
          onClose={() => setLogoutOpen(false)}
          small
          footer={
            <>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setLogoutOpen(false)}
              >
                Batal
              </button>
              <button type="button" className="btn btn-primary" onClick={confirmLogout}>
                <LogOut size={15} /> Ya, keluar
              </button>
            </>
          }
        >
          <p className="muted">
            Anda perlu masuk kembali untuk membuka proyek dan tugas. Semua data
            tetap tersimpan di perangkat ini.
          </p>
        </Modal>
      )}
    </div>
  );
};
