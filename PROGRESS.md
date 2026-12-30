# Progress Implementasi — LokaAsri

Dokumen ini mencatat status pengerjaan aplikasi **LokaAsri** (Sistem Laporan Sampah Telkom University Purwokerto).

**Terakhir diperbarui:** 23 Desember 2026

---

## Ringkasan Status Saat Ini

- **Fase Aktif:** Fase 2–4 (Database, Utilitas, & Auth Selesai)
- **Kondisi Repo Saat Ini:**
  - Proyek Next.js App Router + TypeScript + Tailwind CSS v4 sudah terinisialisasi.
  - Dependensi utama sudah terpasang di `package.json`: `@prisma/client`, `prisma`, `bcryptjs`, `jose`, `cloudinary`, `lucide-react`, `zod`.
  - Skema Prisma (`User`, `Report`, enum `Role`, `ReportStatus`) sudah didefinisikan di `prisma/schema.prisma`, disinkronkan ke Neon PostgreSQL (`prisma db push`), dan di-seed (`admin` & `budi`).
  - Helper `src/lib/prisma.ts`, `src/lib/auth.ts`, `src/lib/cloudinary.ts`, route auth (`/api/auth/login`, `/api/auth/logout`, `/api/auth/me`), serta proteksi rute `src/proxy.ts` sudah selesai.

---

## Checklist Pengerjaan

### Fase 1: Setup Proyek & Dokumentasi
- [x] Inisialisasi proyek Next.js 16 (App Router, TypeScript, Tailwind CSS v4)
- [x] Instalasi dependensi (`@prisma/client`, `prisma`, `bcryptjs`, `jose`, `cloudinary`, `lucide-react`, `zod`)
- [x] Pembuatan `PRD.md` di root proyek
- [x] Pembuatan `PROGRESS.md` di root proyek

### Fase 2: Database & Prisma ORM (Neon PostgreSQL)
- [x] Definisikan enum `Role`, `ReportStatus`, serta model `User` dan `Report` di `prisma/schema.prisma`
- [x] Generate Prisma Client dan sinkronkan skema ke Neon PostgreSQL (`prisma db push`)
- [x] Buat script seed (`prisma/seed.ts`) untuk akun `ADMIN` awal dan `PETUGAS` contoh

### Fase 3: Autentikasi, Utilitas & Konfigurasi
- [x] Konfigurasi helper Prisma singleton (`src/lib/prisma.ts`)
- [x] Konfigurasi helper Cloudinary upload (`src/lib/cloudinary.ts`)
- [x] Implementasi helper auth `bcryptjs` + `jose` HTTP-only cookie (`src/lib/auth.ts`)
- [x] Proteksi rute `/admin/*` dan `/petugas/*` (`src/proxy.ts` — pengganti `middleware.ts` di Next.js 16)

### Fase 4: Backend API Routes
- [x] `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- [x] `GET /api/reports` & `POST /api/reports` (validasi Zod + upload foto canvas ke Cloudinary)
- [x] `PATCH /api/reports/[id]/claim` (atomic task locking untuk Petugas)
- [x] `PATCH /api/reports/[id]/complete` (upload foto bukti bersih & update status ke `SUDAH_DIBERSIHKAN`)
- [x] `GET /api/admin/cleaners`, `POST /api/admin/cleaners`, `DELETE /api/admin/cleaners/[id]` (soft-delete + verifikasi ketik ulang username)

### Fase 5: Antarmuka Civitas Akademika (Publik, Tanpa Login)
- [x] Terapkan tema Clean Light Mode (`#F8FAFC` bg, `#FFFFFF` card, aksen teal `#0F766E`) di `globals.css` & `layout.tsx`
- [x] Landing page `/` yang bersih untuk Telkom University Purwokerto
- [x] Komponen kamera langsung (`getUserMedia`) tanpa `<input type="file">` (`src/components/CameraCapture.tsx`)
- [x] Watermark otomatis waktu & koordinat GPS di `<canvas>` sebelum upload (`src/components/CameraCapture.tsx`)
- [x] Pengambilan GPS otomatis (`navigator.geolocation`) pada form laporan (`src/components/LiveLocationBadge.tsx`)
- [x] Halaman form laporan `/lapor` dan daftar laporan publik `/laporan` lengkap dengan modal perbandingan foto Sebelum & Sesudah

### Fase 6: Antarmuka Petugas
- [x] Halaman `/login` untuk Petugas & Admin
- [x] Dashboard `/petugas` untuk melihat laporan masuk
- [x] Polling berkala (30 detik) + notifikasi toast & badge angka untuk laporan `BELUM_DIBERSIHKAN` baru
- [x] Fitur "Ambil Tugas" (task locking)
- [x] Fitur upload bukti selesai dengan `CameraCapture` & ubah status ke `SUDAH_DIBERSIHKAN`

### Fase 7: Antarmuka Admin
- [x] Dashboard `/admin` untuk melihat statistik & semua laporan, foto sebelum/sesudah, dan petugas yang menangani
- [x] Form buat akun petugas (`name`, `username`, `password`)
- [x] Fitur soft-delete petugas (`isActive: false`) dengan modal konfirmasi double check (ketik ulang `username`)

### Fase 8: Verifikasi & Quality Check
- [x] Verifikasi `npx tsc --noEmit` dan `npm run lint` bebas error
- [ ] Uji alur End-to-End: Civitas Akademika lapor (kamera + GPS + watermark) → Petugas terima notif, klaim, & selesaikan → Admin pantau & kelola petugas
- [x] Pastikan tidak ada `<input type="file">` pada form laporan Civitas Akademika
- [x] Rapikan `README.md` untuk deployment ke Vercel
