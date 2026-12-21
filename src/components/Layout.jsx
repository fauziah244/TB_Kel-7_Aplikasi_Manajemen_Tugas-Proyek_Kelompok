import React, { useMemo, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, FolderKanban, ListTodo, Users, Calendar, BarChart3, Settings,
  LogOut, Menu as MenuIcon, Search, Bell, Folder, ListChecks, AlertCircle,
  LayoutGrid, SquareKanban, StickyNote, UserCog, ChevronDown, Trash2,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { Avatar, Modal } from './ui';
import { timeAgo } from '../utils/helpers';

const MENU = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/projects', label: 'Proyek Saya', icon: FolderKanban },
  { path: '/tasks', label: 'Semua Tugas', icon: ListTodo },
  { path: '/members', label: 'Anggota Tim', icon: Users },
  { path: '/calendar', label: 'Kalender', icon: Calendar },
  { path: '/reports', label: 'Laporan Progres', icon: BarChart3 },
  { path: '/settings', label: 'Pengaturan', icon: Settings },
];

export const Sidebar = ({ collapsed, open, onToggle }) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { currentUser, logout } = useApp();
  const [confirmOut, setConfirmOut] = useState(false);

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${open ? 'open' : ''}`}>
      <div className="sidebar-logo">
        <div className="logo-mark"><FolderKanban size={22} /></div>
        <div className="logo-text">
          TeamFlow
          <div className="logo-tag">Manage Tasks, Achieve Goals</div>
        </div>
      </div>
      <nav className="sidebar-menu">
        <div className="menu-section">Menu</div>
        {MENU.map((m) => {
          const Icon = m.icon;
          return (
            <div
              key={m.path}
              className={`menu-item ${pathname === m.path ? 'active' : ''}`}
              onClick={() => navigate(m.path)}
            >
              <Icon size={18} />
              <span className="menu-label">{m.label}</span>
            </div>
          );
        })}
      </nav>
      <div className="sidebar-footer">
        <div className="menu-item" onClick={() => setConfirmOut(true)} title={currentUser ? currentUser.name : 'Logout'}>
          <LogOut size={18} />
          <span className="menu-label">{currentUser ? 'Keluar' : 'Login'}</span>
        </div>
      </div>
      {confirmOut && (
        <div className="modal-overlay" onClick={() => setConfirmOut(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header"><h3>Konfirmasi Logout</h3></div>
            <div className="modal-body">Apakah Anda yakin ingin keluar dari TeamFlow?</div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setConfirmOut(false)}>Batal</button>
              <button className="btn btn-primary" onClick={() => { setConfirmOut(false); logout(); navigate('/login'); }}>Keluar</button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};

export const Topbar = ({ onToggleSidebar, title }) => {
  const { currentUser, state, logout } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [q, setQ] = useState('');
  const [searchFocus, setSearchFocus] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [confirmOut, setConfirmOut] = useState(false);

  const results = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return null;
    return {
      projects: state.projects.filter((p) => p.name.toLowerCase().includes(query)).slice(0, 4),
      tasks: state.tasks.filter((t) => t.title.toLowerCase().includes(query)).slice(0, 4),
    };
  }, [q, state.projects, state.tasks]);

  const unread = state.activities.length;

  return (
    <header className="topbar">
      <button className="icon-btn hamburger" onClick={onToggleSidebar} aria-label="Menu"><MenuIcon size={18} /></button>
      <h1>{title || location.pathname}</h1>
      <div className="topbar-search">
        <Search size={16} />
        <input
          placeholder="Cari proyek atau tugas..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => setSearchFocus(true)}
          onBlur={() => setTimeout(() => setSearchFocus(false), 150)}
        />
        {searchFocus && results && (
          <div className="dropdown-menu" style={{ left: 0, right: 0, top: 42 }}>
            {results.projects.length + results.tasks.length === 0 && <div className="dropdown-item">Tidak ditemukan</div>}
            {results.projects.map((p) => (
              <div key={p.id} className="dropdown-item" onClick={() => { navigate('/projects/' + p.id); setQ(''); }}>
                <Folder size={15} /> {p.name}
              </div>
            ))}
            {results.tasks.map((t) => (
              <div key={t.id} className="dropdown-item" onClick={() => { navigate('/tasks/' + t.id); setQ(''); }}>
                <ListTodo size={15} /> {t.title}
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="dropdown">
        <button className="icon-btn" onClick={() => { setNotifOpen(!notifOpen); setProfileOpen(false); }} aria-label="Notifikasi">
          <Bell size={18} />{unread > 0 && <span className="dot">{unread}</span>}
        </button>
        {notifOpen && (
          <div className="dropdown-menu">
            <div className="dropdown-item" style={{ fontWeight: 700 }}>Notifikasi</div>
            <div className="divider" />
            {state.activities.slice(0, 6).map((a) => (
              <div key={a.id} className="dropdown-item"><AlertCircle size={14} /> {a.text}<div className="muted small">{timeAgo(a.createdAt)}</div></div>
            ))}
            {state.activities.length === 0 && <div className="dropdown-item">Belum ada notifikasi</div>}
          </div>
        )}
      </div>
      <div className="dropdown">
        <button className="row" style={{ background: 'none', border: 'none', cursor: 'pointer', gap: 8 }} onClick={() => { setProfileOpen(!profileOpen); setNotifOpen(false); }}>
          <Avatar name={currentUser?.name || '?'} />
          <div style={{ textAlign: 'left' }}><div style={{ fontWeight: 700, fontSize: 14 }}>{currentUser?.name}</div><div className="muted small">{currentUser?.role === 'lead' ? 'Ketua Proyek' : 'Anggota Tim'}</div></div>
          <ChevronDown size={16} />
        </button>
        {profileOpen && (
          <div className="dropdown-menu">
            <div className="dropdown-item" onClick={() => navigate('/settings')}><UserCog size={15} /> Pengaturan</div>
            <div className="dropdown-sep" />
            <div className="dropdown-item" onClick={() => { setProfileOpen(false); setConfirmOut(true); }}><Trash2 size={15} /> Keluar</div>
          </div>
        )}
      </div>
      {confirmOut && (
        <div className="modal-overlay" onClick={() => setConfirmOut(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header"><h3>Konfirmasi Logout</h3></div>
            <div className="modal-body">Apakah Anda yakin ingin keluar dari TeamFlow?</div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setConfirmOut(false)}>Batal</button>
              <button className="btn btn-primary" onClick={() => { setConfirmOut(false); logout(); navigate('/login'); }}>Keluar</button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export const Layout = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { pathname } = useLocation();
  const titles = {
    '/': 'Dashboard',
    '/projects': 'Proyek Saya',
    '/tasks': 'Semua Tugas',
    '/members': 'Anggota Tim',
    '/calendar': 'Kalender',
    '/reports': 'Laporan Progres',
    '/settings': 'Pengaturan',
  };
  const title = titles[pathname] || 'TeamFlow';

  const toggleSidebar = () => {
    if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(max-width: 900px)').matches) {
      setDrawerOpen((o) => !o);
    } else {
      setCollapsed((c) => !c);
    }
  };

  return (
    <div className="shell">
      <Sidebar collapsed={collapsed} open={drawerOpen} onToggle={toggleSidebar} />
      <div className={`main ${collapsed ? 'collapsed' : ''}`}>
        <Topbar onToggleSidebar={toggleSidebar} title={title} />
        <main className="content">{children}</main>
      </div>
    </div>
  );
};
