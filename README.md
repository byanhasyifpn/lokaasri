# LokaAsri — Sistem Laporan Sampah Telkom University Purwokerto

Aplikasi web pelaporan kebersihan dan titik sampah untuk **Telkom University Purwokerto** (*Jl. DI Panjaitan No. 128, Purwokerto Kidul, Kec. Purwokerto Sel., Kabupaten Banyumas, Jawa Tengah*).

## Fitur Utama

- **Civitas Akademika (Tanpa Login):**
  - Form laporan di `/lapor` dengan kamera langsung (`getUserMedia`, tanpa `<input type="file">`), GPS otomatis, dan watermark waktu WIB + koordinat di `<canvas>`.
  - Daftar laporan publik di `/laporan` lengkap dengan filter status (`Semua`, `Belum`, `Sedang`, `Selesai`) serta modal perbandingan foto Sebelum & Sesudah.
- **Petugas (`/petugas`):**
  - Polling otomatis setiap 30 detik + notifikasi toast & badge jumlah laporan baru.
  - *Task locking* atomik (`Ambil Tugas`) dan unggah foto bukti bersih (`CameraCapture`).
- **Admin (`/admin`):**
  - Ringkasan statistik laporan, tabel monitoring lengkap (foto sebelum/sesudah, lokasi, petugas).
  - Manajemen akun petugas (tambah akun & *soft-delete* `isActive: false` dengan konfirmasi ketik ulang `username`).

## Tech Stack

- Next.js 16 (App Router) + TypeScript + Tailwind CSS v4
- Neon PostgreSQL + Prisma ORM
- Autentikasi Credentials (`bcryptjs` + `jose` JWT HTTP-only cookie)
- Cloudinary (penyimpanan foto sebelum & sesudah)

## Setup Lokal

1. Salin dan lengkapi environment variables di `.env`:
   ```env
   DATABASE_URL="postgresql://..."
   JWT_SECRET="secret-acak-minimal-32-karakter"
   CLOUDINARY_CLOUD_NAME="..."
   CLOUDINARY_API_KEY="..."
   CLOUDINARY_API_SECRET="..."
   ```
2. Install dependensi dan generate Prisma Client:
   ```bash
   npm install
   npx prisma generate
   npx prisma db push
   ```
3. Jalankan seed untuk membuat akun awal:
   ```bash
   ./node_modules/.bin/jiti prisma/seed.ts
   ```
   - **Admin default:** `admin` / `AdminWage2026!`
   - **Petugas contoh:** `budi` / `Petugas123!`
4. Jalankan server development:
   ```bash
   npm run dev
   ```

## Deployment ke Vercel

1. Hubungkan repositori ke proyek baru di [Vercel](https://vercel.com).
2. Tambahkan seluruh environment variables (`DATABASE_URL`, `JWT_SECRET`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`) pada pengaturan **Environment Variables** di Vercel.
3. Pastikan **Build Command** menjalankan generate Prisma sebelum build:
   ```bash
   npx prisma generate && next build
   ```
4. Deploy proyek. Pastikan `DATABASE_URL` mengarah ke database Neon PostgreSQL yang sudah di-push (`npx prisma db push`) dan di-seed.
