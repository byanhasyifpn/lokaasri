# Product Requirements Document (PRD) — LokaAsri

**Nama Aplikasi:** LokaAsri (Sistem Laporan Sampah Telkom University Purwokerto)  
**Lokasi Target:** Telkom University Purwokerto — Jl. DI Panjaitan No. 128, Purwokerto Kidul, Kec. Purwokerto Sel., Kabupaten Banyumas, Jawa Tengah  
**Tanggal Dokumen:** 23 Desember 2026  

---

## 1. Latar Belakang & Tujuan

Telkom University Purwokerto merupakan salah satu pasar tradisional utama di Purwokerto dengan aktivitas perdagangan yang padat setiap hari. Penumpukan sampah di titik-titik tertentu sering kali terlambat ditangani karena pelaporan masih bersifat manual atau tidak terpantau status penyelesaiannya.

**LokaAsri** hadir sebagai aplikasi web yang menghubungkan **Civitas Akademika (tanpa login)**, **Petugas Kebersihan**, dan **Admin Pengelola Kampus** dalam satu alur pelaporan yang cepat, akuntabel, dan transparan:
- Memudahkan civitas akademika melaporkan titik sampah secara langsung dari lokasi kejadian tanpa perlu membuat akun.
- Menjamin keaslian laporan melalui pengambilan foto kamera langsung (*live camera*) yang diberi watermark waktu dan koordinat GPS secara otomatis.
- Memastikan setiap laporan ditangani oleh satu petugas yang jelas (*task locking*) hingga tuntas dengan bukti foto sesudah dibersihkan.
- Memberikan visibilitas penuh kepada Admin untuk memantau kinerja kebersihan dan mengelola akun petugas.

---

## 2. Tech Stack

| Lapisan | Teknologi |
| :--- | :--- |
| **Framework** | Next.js 16 (App Router) + TypeScript |
| **Styling & UI** | Tailwind CSS v4 + `lucide-react` |
| **Database & ORM** | Neon PostgreSQL + Prisma ORM (`@prisma/client`) |
| **Autentikasi** | Credentials (`bcryptjs` untuk hashing password + `jose` untuk JWT di HTTP-only cookie) |
| **Media Storage** | Cloudinary (`cloudinary`) |
| **Validasi Input** | Zod (`zod`) |

---

## 3. Tema & Desain Visual

Aplikasi menggunakan pendekatan **Clean Light Mode** yang bersih, profesional, dan mudah dibaca di kondisi pencahayaan luar ruangan (lapangan):
- **Background Utama:** `#F8FAFC` (Slate 50)
- **Surface / Card:** `#FFFFFF` (Putih bersih dengan border halus `#E2E8F0`)
- **Aksen Utama (Primary):** `#0F766E` (Teal 700 — tombol utama, header aktif, badge aksen)
- **Hover Aksen:** `#115E59` (Teal 800)
- **Teks Utama:** `#0F172A` (Slate 900)
- **Teks Sekunder:** `#475569` (Slate 600)
- **Indikator Status Laporan:**
  - `BELUM_DIBERSIHKAN`: Amber / Merah lembut (menunggu penanganan)
  - `SEDANG_DIBERSIHKAN`: Biru / Cyan lembut (sedang ditangani petugas)
  - `SUDAH_DIBERSIHKAN`: Hijau / Emerald lembut (selesai dibersihkan)
- **Responsivitas:** *Mobile-first* untuk Civitas Akademika dan Petugas di area kampus, serta tata letak tabel/grid yang lega untuk Admin di desktop.

---

## 4. Role Pengguna & Aturan Inti

Aplikasi memiliki **3 Role**:

### 4.1. Civitas Akademika (Publik — Tanpa Login)
Civitas Akademika dapat langsung mengakses halaman utama tanpa registrasi atau login.
1. **Landing Page Bersih:**
   - Informasi singkat sistem LokaAsri & lokasi Telkom University Purwokerto.
   - Akses cepat ke form "Buat Laporan Sampah" dan daftar laporan terkini.
2. **Form Laporan Sampah:**
   - **Zona / Kawasan (Wajib):** Pelapor memilih zona lokasi sampah: `Gedung DC`, `Gedung TT`, `Kantin`, `Parkiran`, `Taman/Lapangan`, atau `Lainnya`.
   - **Kode Tiket:** Setiap laporan baru otomatis mendapat kode tiket unik berformat `LA-XXXX` (4 karakter alfanumerik tanpa karakter ambigu) yang ditampilkan di layar sukses dan dipakai untuk memantau status laporan.
   - **Nama Pelapor (Opsional):** Jika dikosongkan, tersimpan sebagai `"Anonim"` (atau `null` dan ditampilkan sebagai Anonim).
   - **Deskripsi / Patokan Lokasi:** Keterangan singkat titik sampah (mis. "Dekat tangga Gedung DC" atau "Samping Kantin Gedung TT").
   - **GPS Otomatis:** Mengambil `latitude` dan `longitude` secara otomatis melalui `navigator.geolocation`. Sistem menampilkan status akurasi/koordinat dan menolak submit jika izin lokasi belum diberikan atau koordinat belum tersedia.
   - **Foto HANYA dari Kamera Langsung (`getUserMedia`):**
     - Menggunakan `navigator.mediaDevices.getUserMedia` (memprioritaskan kamera belakang `facingMode: "environment"`).
     - **DILARANG KERAS** menyediakan `<input type="file">` pada form civitas akademika agar pelapor tidak bisa mengunggah foto lama dari galeri.
   - **Watermark Otomatis di `<canvas>`:**
     - Saat tombol ambil foto ditekan, frame video digambar ke elemen `<canvas>`.
     - Di atas gambar langsung ditambahkan watermark berisi:
       - Label: `LokaAsri - Telkom University Purwokerto`
       - Waktu pengambilan (tanggal & jam lokal WIB)
       - Koordinat GPS (`Lat, Lng`)
     - Hasil gambar dari `<canvas>` dikirim ke server/Cloudinary sebagai foto sebelum dibersihkan (`beforeImageUrl`).
3. **Daftar & Status Laporan Publik:**
   - Civitas Akademika dapat melihat daftar laporan terbaru beserta statusnya:
     - `BELUM_DIBERSIHKAN`
     - `SEDANG_DIBERSIHKAN`
     - `SUDAH_DIBERSIHKAN`
   - Menampilkan foto kondisi awal (`beforeImageUrl`) dan **foto bukti bersih** (`afterImageUrl`) jika status sudah `SUDAH_DIBERSIHKAN`.

### 4.2. Petugas Kebersihan (Login Credentials)
Petugas masuk melalui halaman `/login` menggunakan `username` dan `password` yang dibuatkan oleh Admin. Akun dengan `isActive: false` tidak diizinkan login.
1. **Lihat Laporan Masuk & Notifikasi:**
   - Dashboard petugas menampilkan daftar laporan masuk (terutama yang berstatus `BELUM_DIBERSIHKAN` dan tugas yang sedang dikerjakan oleh petugas tersebut).
   - **Notifikasi Polling + Toast:** Aplikasi melakukan *polling* berkala (mis. setiap 10–15 detik) untuk mendeteksi laporan `BELUM_DIBERSIHKAN` baru yang masuk, lalu memunculkan notifikasi *toast* di layar petugas.
2. **Ambil Tugas (Task Locking):**
   - Petugas menekan tombol **"Ambil Tugas"** pada laporan berstatus `BELUM_DIBERSIHKAN`.
   - Backend memproses secara atomik (`updateMany` dengan kondisi `id` dan `status = 'BELUM_DIBERSIHKAN'`):
     - Jika berhasil, status berubah menjadi `SEDANG_DIBERSIHKAN`, `petugasId` diisi ID petugas tersebut, dan `claimedAt` dicatat.
     - Jika sudah diambil petugas lain terlebih dahulu, sistem mengembalikan error konflik (`409 Conflict`) sehingga tidak ada dua petugas mengerjakan laporan yang sama.
3. **Upload Bukti Selesai:**
   - Hanya petugas yang mengunci laporan (`petugasId === currentUser.id`) yang dapat menyelesaikan tugas tersebut.
   - Petugas mengambil/mengunggah foto bukti area sudah bersih ke Cloudinary (`afterImageUrl`).
   - Status laporan berubah menjadi `SUDAH_DIBERSIHKAN` dan `completedAt` dicatat.

### 4.3. Admin (Login Credentials)
Admin masuk melalui halaman `/login` menggunakan akun dengan role `ADMIN`.
1. **Monitoring Semua Laporan:**
   - Melihat seluruh laporan dengan ringkasan jumlah per status.
   - Melihat detail lengkap setiap laporan:
     - Foto sebelum (`beforeImageUrl`) dan foto sesudah (`afterImageUrl`).
     - Nama pelapor (atau Anonim), deskripsi titik lokasi, koordinat GPS, waktu lapor, waktu diambil, waktu selesai.
     - **Siapa petugas yang menangani** (nama & username petugas).
2. **Manajemen Akun Petugas:**
   - **Buat Akun Petugas:** Admin mengisi `name` (nama lengkap), `username` (unik), dan `password` (di-hash dengan `bcryptjs`). Role otomatis `PETUGAS` dan `isActive: true`.
   - **Lihat Daftar Petugas:** Menampilkan daftar akun petugas beserta status aktif/nonaktif dan jumlah tugas yang ditangani.
   - **Soft-Delete Petugas (`isActive: false`) dengan Double Check:**
     - Admin tidak menghapus baris user secara permanen agar riwayat laporan tetap utuh.
     - Saat Admin memilih untuk menonaktifkan petugas, muncul dialog konfirmasi (*double check*) yang mewajibkan Admin **mengetik ulang `username` petugas** secara persis sebelum tombol konfirmasi nonaktif dapat ditekan.
     - Setelah `isActive` menjadi `false`, petugas tidak bisa login dan sesi aktifnya ditolak oleh API/middleware.

---

## 5. Rancangan Model Data (Prisma Schema)

```prisma
enum Role {
  ADMIN
  PETUGAS
}

enum ReportStatus {
  BELUM_DIBERSIHKAN
  SEDANG_DIBERSIHKAN
  SUDAH_DIBERSIHKAN
}

model User {
  id        String   @id @default(cuid())
  name      String
  username  String   @unique
  password  String
  role      Role     @default(PETUGAS)
  isActive  Boolean  @default(true)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  reports   Report[] @relation("PetugasReports")
}

model Report {
  id             String       @id @default(cuid())
  ticketCode     String       @unique
  reporterName   String?
  description    String?
  zone           String?
  latitude       Float
  longitude      Float
  beforeImageUrl String
  afterImageUrl  String?
  status         ReportStatus @default(BELUM_DIBERSIHKAN)

  petugasId      String?
  petugas        User?        @relation("PetugasReports", fields: [petugasId], references: [id])

  createdAt      DateTime     @default(now())
  claimedAt      DateTime?
  completedAt    DateTime?
  updatedAt      DateTime     @updatedAt

  @@index([status, createdAt])
  @@index([petugasId])
  @@index([zone])
}
```

---

## 6. Rancangan Rute Halaman & API

### 6.1. Halaman (App Router)
- `/` — Landing page Civitas Akademika: hero bersih, form laporan kamera langsung + GPS + watermark canvas, dan daftar laporan publik beserta foto sebelum/sesudah.
- `/login` — Halaman login untuk `PETUGAS` dan `ADMIN`.
- `/petugas` — Dashboard Petugas (dilindungi auth `PETUGAS`): notifikasi polling/toast laporan baru, daftar tugas, aksi ambil tugas (task locking), dan upload bukti selesai.
- `/admin` — Dashboard Admin (dilindungi auth `ADMIN`): monitoring semua laporan (foto sebelum/sesudah & petugas), serta manajemen akun petugas (tambah & soft-delete dengan ketik ulang username).

### 6.2. API Endpoints
- `POST /api/auth/login` — Validasi `username` & `password` (`bcryptjs`), cek `isActive === true`, terbitkan JWT (`jose`) ke HTTP-only cookie.
- `POST /api/auth/logout` — Hapus HTTP-only cookie sesi.
- `GET /api/auth/me` — Ambil profil user dari cookie sesi saat ini.
- `GET /api/reports` — Daftar laporan (publik untuk halaman civitas akademika; mendukung filter status/since untuk polling petugas dan detail lengkap untuk admin).
- `POST /api/reports` — Buat laporan baru dari Civitas Akademika (upload foto hasil canvas ke Cloudinary, simpan koordinat, zona, & metadata ke DB, serta terbitkan kode tiket unik `LA-XXXX`).
- `PATCH /api/reports/[id]/claim` — *(Petugas)* Task locking atomik dari `BELUM_DIBERSIHKAN` ke `SEDANG_DIBERSIHKAN`.
- `PATCH /api/reports/[id]/complete` — *(Petugas)* Upload foto bukti bersih ke Cloudinary & ubah status ke `SUDAH_DIBERSIHKAN`.
- `GET /api/admin/petugas` — *(Admin)* Daftar semua petugas.
- `POST /api/admin/petugas` — *(Admin)* Buat akun petugas baru.
- `PATCH /api/admin/petugas/[id]/deactivate` — *(Admin)* Soft-delete petugas (`isActive: false`) dengan validasi `confirmUsername` dari server.

---

## 7. Keamanan & Integritas Sistem

1. **Password Hashing:** Semua password di-hash menggunakan `bcryptjs` dengan salt rounds yang memadai.
2. **Session Management:** Token JWT ditandatangani dengan `jose` (`HS256`) dan disimpan di HTTP-only, `SameSite=Lax`, `Secure` (di production) cookie.
3. **Authorization Check:** Setiap endpoint `/api/admin/*` wajib memverifikasi `role === 'ADMIN'` dan `isActive === true`; endpoint petugas wajib memverifikasi `role === 'PETUGAS'` (atau `ADMIN` bila relevan) dan `isActive === true` langsung terhadap database agar akun yang baru di-soft-delete langsung terblokir.
4. **Anti-Galeri Civitas Akademika:** Form civitas akademika secara teknis hanya merender komponen kamera `getUserMedia` + `<canvas>` tanpa elemen `<input type="file">` sama sekali.
5. **Atomicity Task Locking:** Klaim tugas memakai kondisi `where: { id, status: 'BELUM_DIBERSIHKAN' }` di Prisma agar bebas *race condition*.
