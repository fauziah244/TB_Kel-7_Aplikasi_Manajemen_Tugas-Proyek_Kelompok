# TeamFlow — Manajemen Tugas & Proyek

TeamFlow adalah aplikasi web untuk mengelola tugas dan proyek secara kolaboratif. Aplikasi ini
dirancang agar mudah dipakai oleh mahasiswa, organisasi kemahasiswaan, maupun tim kerja umum:
setiap proyek memiliki ketua, anggota, daftar tugas dengan tenggat, papan tugas (Kanban), diskusi,
lampiran, kalender, dan laporan progres.

Aplikasi ini adalah **demo frontend**: seluruh data disimpan di `localStorage` browser, sehingga
tidak membutuhkan server atau basis data.

## Teknologi

- React 19 + Vite 8
- React Router 7
- Recharts (grafik dashboard & laporan)
- Lucide React (ikon)
- CSS murni dengan variabel desain (tanpa framework CSS)

## Fitur Utama

| Halaman | Isi |
| --- | --- |
| **Masuk / Daftar** | Tampilan terbelah (branding + formulir), tombol lihat kata sandi, "Ingat saya", akun demo sekali klik, validasi berbahasa Indonesia, pilihan peran saat mendaftar. |
| **Dashboard** | Panduan singkat 4 langkah (bisa disembunyikan), 4 kartu statistik yang bisa diklik, grafik penyelesaian tugas (7 hari / bulan ini / tahun ini), tenggat terdekat, proyek terdekat, dan aktivitas terbaru. |
| **Proyek** | Pencarian, filter status & tenggat, kartu proyek dengan progres, penanda proyek terlambat, buat/edit/hapus proyek (ketua proyek). |
| **Detail Proyek** | 5 tab: Ringkasan, Papan Tugas (Kanban dengan seret-lepas dan menu status), Daftar Tugas, Anggota, Diskusi. |
| **Tugas** | Filter status (dengan penanda terlambat), filter proyek & prioritas, pencarian, opsi "Tugas saya", tabel dengan aksi cepat. |
| **Detail Tugas** | Status pengerjaan yang bisa diklik, informasi tugas, tenggat (dengan penanda terlambat), lampiran (maks. 5 MB per berkas), komentar, edit/hapus sesuai izin. |
| **Kalender** | Kalender bulanan (Senin–Minggu) dengan tugas berwarna sesuai status, penanda hari ini, agenda harian, navigasi bulan, tombol "Hari Ini". |
| **Laporan** | 6 kartu statistik, grafik progres per proyek, kontribusi anggota, distribusi status, ringkasan cepat, tabel ringkasan proyek, unduh CSV, dan cetak/PDF. |
| **Anggota Tim** | Daftar anggota dengan statistik proyek & tugas, pencarian, filter peran, tambah/hapus akun (ketua proyek). |
| **Pengaturan** | Ubah nama, email, kata sandi, preferensi notifikasi (tersimpan otomatis), ringkasan akun & izin, dan tombol kembalikan data demo. |
| **Navigasi global** | Sidebar berkelompok (bisa diciutkan di desktop, laci di ponsel), pencarian global proyek/tugas/anggota (pintasan `/`), panel notifikasi dengan status dibaca, panduan penggunaan, menu profil, dan konfirmasi keluar. |

## Akun Demo

Semua akun demo memakai kata sandi **`password`**.

| Nama | Email | Peran |
| --- | --- | --- |
| Rizky Pratama | `lead@teamflow.app` | Ketua Proyek |
| Sari Wulandari | `sari@teamflow.app` | Anggota Tim |
| Bimo Anggara | `bimo@teamflow.app` | Anggota Tim |
| Lina Chandra | `lina@teamflow.app` | Anggota Tim |

Di halaman masuk tersedia kartu akun demo (Ketua Proyek & Anggota Tim) yang otomatis mengisi
formulir. Akun Bimo dan Lina dapat dimasukkan secara manual.

## Cara Menjalankan

Prasyarat: Node.js 20+ dan npm.

```bash
npm install
npm run dev      # menjalankan server pengembangan di http://localhost:5173
npm run build    # membuat versi produksi ke folder dist/
npm run preview  # mencoba hasil build
```

## Peran & Hak Akses

TeamFlow memakai model izin berbasis kepemilikan proyek:

- **Ketua Proyek (lead)**
  - Membuat proyek baru; otomatis menjadi pemilik (ketua) proyek tersebut.
  - Mengelola (edit/hapus) proyek, anggota, dan diskusi **hanya pada proyek miliknya**.
  - Mengedit dan menghapus tugas apa pun di proyek miliknya.
  - Menambah dan menghapus akun anggota di halaman Anggota Tim.
- **Anggota Tim (member)**
  - Melihat semua proyek dan detail proyek.
  - Membuat tugas pada proyek yang diikuti (termasuk proyek yang ia miliki).
  - Memperbarui status tugas di proyek yang diikuti (lewat Papan Tugas atau Detail Tugas).
  - Mengedit dan menghapus tugas yang ia buat sendiri.
  - Berkomentar, berdiskusi, dan mengunggah lampiran pada proyek/tugas yang diikuti.
- **Pemilik proyek (ketua)** juga dapat membuat tugas, memperbarui status, mengedit/menghapus tugas
  di proyeknya, serta mengelola anggota proyek tersebut.

## Alur Penggunaan Singkat

1. **Masuk** dengan akun demo (mis. `lead@teamflow.app` / `password`).
2. **Buat proyek** dari tombol *Buat Proyek Baru* di halaman Proyek atau Dashboard.
3. **Tambah anggota** ke proyek melalui tab *Anggota* di detail proyek.
4. **Tambah tugas** dari Dashboard, halaman Tugas, atau tab *Papan Tugas*; tentukan proyek,
   penanggung jawab, prioritas, dan tenggat.
5. **Kerjakan bersama**: pindahkan status tugas di Papan Tugas, buka detail tugas untuk diskusi
   dan lampiran.
6. **Pantau progres** di Dashboard, Kalender, dan Laporan; unduh CSV atau cetak laporan.

## Penyimpanan Data & Migrasi

- State aplikasi disimpan di `localStorage` dengan kunci `teamflow-state-v2`.
- Sesi pengguna disimpan di `localStorage` (jika "Ingat saya" dicentang) atau `sessionStorage`.
- Status "sudah dibaca" pada panel notifikasi disimpan per pengguna di `teamflow-notif-read-<userId>`.
- Data versi lama (`teamflow-state-v1`) dimigrasikan otomatis ke skema v2 saat pertama kali dibuka
  (menambahkan pemilik proyek, pembuat tugas, kategori aktivitas, preferensi notifikasi, dll.).
- Tombol **Kembalikan Data Demo** di halaman Pengaturan menghapus seluruh perubahan dan memuat ulang
  data contoh dengan tanggal yang dihitung relatif terhadap hari ini.
- Tanggal contoh (mulai, tenggat, aktivitas) bersifat dinamis sehingga demo selalu menampilkan
  tugas yang terlambat, sedang berjalan, dan selesai secara realistis.

## Struktur Proyek

```
src/
├── components/
│   ├── AuthLayout.jsx      # Kerangka halaman masuk/daftar
│   ├── Guide.jsx           # Langkah panduan & modal panduan
│   ├── Layout.jsx          # Sidebar, topbar, pencarian global, notifikasi, profil
│   ├── ProjectForm.jsx     # Formulir proyek (modal)
│   ├── TaskForm.jsx        # Formulir tugas (modal & halaman)
│   └── ui.jsx              # Card, Badge, Avatar, Modal, Field, Alert, dsb.
├── data/
│   └── seed.js             # Data contoh dinamis (akun, proyek, tugas, aktivitas)
├── pages/
│   ├── Login.jsx, Register.jsx
│   ├── Dashboard.jsx, Projects.jsx, Tasks.jsx, TaskDetail.jsx, TaskFormPage.jsx
│   ├── Calendar.jsx, Reports.jsx, Members.jsx, Settings.jsx
│   └── project/            # ProjectDetail + 5 tab (Ringkasan, Papan, Tugas, Anggota, Diskusi)
├── store/
│   └── AppContext.jsx      # Sumber data tunggal: state, localStorage, izin, toast, aktivitas
├── utils/
│   └── helpers.js          # Format tanggal, label, izin, progres, berkas
├── App.jsx                 # Routing
├── main.jsx                # Titik masuk
└── styles.css              # Sistem desain & seluruh gaya (termasuk responsif & cetak)
```

## Perbaikan & Penambahan Dibanding Versi Sebelumnya

**Perbaikan bug & konsistensi**

- Rute edit tugas (`/tasks/:id/edit`) diperbaiki agar membaca `id` dari parameter URL dan
  menampilkan formulir edit yang benar (sebelumnya bermasalah).
- Formulir tugas disatukan untuk mode modal dan halaman, dengan validasi judul, proyek, dan
  penanggung jawab; pilihan penanggung jawab kini hanya anggota proyek terpilih.
- Perhitungan tanggal/tenggat memakai tanggal lokal (bukan UTC) sehingga penanda "terlambat" dan
  "hari ini" tidak meleset satu hari; data contoh tidak lagi memakai tanggal statis yang basi.
- Izin pengguna diperbaiki: anggota tidak bisa lagi mengubah/menghapus proyek atau tugas milik
  orang lain; ketua proyek hanya mengelola proyek miliknya.
- Hapus anggota kini benar-benar menghapus akun dan mengeluarkannya dari seluruh proyek (tidak
  menyisakan data yatim); tugas yang ditugaskan kepadanya dilepas dengan aman.
- Formulir dan tombol konsisten berbahasa Indonesia, termasuk label status (`Belum Dimulai`,
  `Sedang Dikerjakan`, `Selesai`) dan prioritas (`Rendah`, `Sedang`, `Tinggi`).

**Fitur & peningkatan pengalaman pengguna**

- **Sistem desain baru** (`src/styles.css`): kartu putih di atas latar krem hangat, palet maroon
  dan emas dipertahankan, tipografi lebih rapi, badge semantik, tombol & formulir konsisten,
  animasi halus, dukungan `prefers-reduced-motion`, serta gaya cetak laporan.
- **Tampilan responsif**: sidebar menjadi laci di layar kecil, topbar adaptif, grid menyesuaikan,
  tanpa gulir horizontal di ponsel.
- **Tampilan masuk/daftar baru** dengan panel branding, daftar fitur, akun demo sekali klik, dan
  pilihan peran saat mendaftar.
- **Toast global** untuk umpan balik setiap aksi (simpan, hapus, pindah status, unggah, dll.).
- **Pencarian global** di topbar (proyek, tugas, anggota) dengan pintasan papan tik `/` dan navigasi
  langsung ke hasil.
- **Notifikasi berfungsi**: preferensi per pengguna di Pengaturan, panel notifikasi dengan jumlah
  belum dibaca, tombol tandai dibaca, dan pengingat tenggat mendesak.
- **Panduan pengguna**: kartu 4 langkah di Dashboard dan modal panduan lengkap termasuk penjelasan
  peran.
- **Kalender & agenda** baru, **Laporan** dengan grafik Recharts, ringkasan cepat, ekspor CSV, dan
  cetak/PDF.
- **Diskusi per proyek** dan **komentar per tugas**, **lampiran berkas** (maks. 5 MB) dengan
  pratinjau nama/tipe berkas.
- **Papan Tugas (Kanban)** dengan seret-lepas antarkolom dan menu ubah status sebagai alternatif
  yang ramah papan tik/ponsel.
- **Dashboard** dengan grafik yang berfungsi (sebelumnya bermasalah), periode fleksibel, tenggat
  terdekat, dan statistik yang bisa diklik.
- **Aktivitas** kini dicatat untuk semua perubahan (proyek, tugas, komentar, lampiran, anggota)
  dengan kategori dan tautan langsung ke proyek/tugas terkait.
- **Skema data v2** dengan migrasi otomatis dari v1 dan data contoh yang realistis.

## Batasan

- Tidak ada backend/autentikasi server: kata sandi disimpan apa adanya di `localStorage` dan hanya
  cocok untuk keperluan demo/pembelajaran.
- Lampiran disimpan sebagai data URL di `localStorage`, sehingga kapasitas total terbatas pada
  kuota `localStorage` browser (sekitar 5 MB); batas per berkas 5 MB.
- Data hanya tersedia di browser dan perangkat yang sama.
