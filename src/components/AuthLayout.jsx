import React from 'react';
import {
  FolderKanban,
  CheckCircle2,
  LayoutDashboard,
  CalendarDays,
  BarChart3,
} from 'lucide-react';

const FEATURES = [
  {
    icon: LayoutDashboard,
    title: 'Ringkasan yang jelas',
    text: 'Lihat progres, tenggat terdekat, dan tugas terlambat dalam satu tampilan.',
  },
  {
    icon: CalendarDays,
    title: 'Tenggat terkendali',
    text: 'Pantau jadwal tugas di kalender dan dapatkan penanda jatuh tempo.',
  },
  {
    icon: BarChart3,
    title: 'Laporan siap dibagikan',
    text: 'Lihat kontribusi anggota dan unduh laporan progres dalam format CSV.',
  },
];

export const AuthLayout = ({ children }) => (
  <div className="auth-page">
    <aside className="auth-brand-panel">
      <div className="auth-brand-top">
        <div className="logo-mark">
          <FolderKanban size={22} />
        </div>
        <div>
          <div className="auth-brand-name">TeamFlow</div>
          <div className="auth-brand-tag">Manajemen Tugas &amp; Proyek</div>
        </div>
      </div>

      <div className="auth-brand-content">
        <span className="auth-eyebrow">Untuk mahasiswa, organisasi, dan tim kerja</span>
        <h1>Satu tempat untuk tugas, proyek, dan tim.</h1>
        <p>
          Rencanakan pekerjaan, bagi peran, pantau tenggat, dan selesaikan
          target bersama tanpa kebingungan.
        </p>
        <ul className="auth-feature-list">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <li key={f.title}>
                <span className="auth-feature-icon">
                  <Icon size={18} />
                </span>
                <div>
                  <div className="auth-feature-title">
                    <CheckCircle2 size={14} /> {f.title}
                  </div>
                  <div className="auth-feature-text">{f.text}</div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="auth-brand-foot">
        Aplikasi demo lokal &middot; data tersimpan di browser perangkat ini.
      </div>
    </aside>

    <main className="auth-card-panel">
      <div className="auth-card">{children}</div>
    </main>
  </div>
);
