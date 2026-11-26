# E-Sarpras

Sistem Pengaduan Kerusakan Barang & Fasilitas Sekolah. Aplikasi ini memisahkan
antarmuka dan API secara tegas dalam satu repositori:

- `backend/` berisi aplikasi Laravel, REST API, autentikasi Sanctum, dan database MySQL.
- `frontend/` berisi aplikasi React SPA yang mengonsumsi API backend.

## Arsitektur

```text
e-sarpras-sekolah/
├── backend/                    # Laravel 13 + Sanctum
│   ├── app/
│   │   ├── Enums/              # UserRole, ComplaintStatus, UrgencyLevel
│   │   ├── Http/
│   │   │   ├── Controllers/Api # Controller tipis untuk API
│   │   │   ├── Middleware/     # RoleMiddleware
│   │   │   ├── Requests/       # Validasi input dan upload
│   │   │   └── Resources/      # Format respons API
│   │   ├── Models/             # User, Room, Category, Complaint, ComplaintLog
│   │   └── Services/           # ComplaintService
│   ├── database/migrations/
│   ├── database/seeders/
│   ├── routes/api.php
│   └── .env.example
├── frontend/                   # Vite + React + TypeScript + Tailwind CSS
│   ├── src/
│   │   ├── components/         # Layout, UI, tiket, dan aksi admin
│   │   ├── context/            # AuthContext dan proteksi rute
│   │   ├── pages/              # Halaman publik, pelapor, admin, teknisi
│   │   ├── services/api.ts     # Axios client dengan Bearer Token
│   │   ├── types/              # Tipe data TypeScript
│   │   └── lib/                # Helper format dan gaya form
│   └── .env.example
├── .gitignore
└── README.md
```

Backend menggunakan PHP Enum, Eloquent relation, Form Request, API Resource, dan
service layer. Setiap perubahan status tiket otomatis dicatat ke `complaint_logs`.
Frontend menggunakan Axios interceptor untuk menyisipkan Bearer Token dan menangani
sesi kedaluwarsa.

## Teknologi

| Bagian | Teknologi |
| --- | --- |
| Backend | Laravel 13, PHP 8.3+, MySQL/MariaDB, Laravel Sanctum |
| Frontend | Vite 8, React 19, TypeScript 7, Tailwind CSS 4, React Router 7 |
| Ikon | Lucide React |
| HTTP Client | Axios |
| Font | Plus Jakarta Sans, JetBrains Mono |

## Fitur per Role

### Admin

- Dashboard seluruh tiket dengan statistik dan distribusi status.
- Manajemen Tiket Masuk di `/admin/complaints`:
  - Filter status, urgensi, dan ruangan.
  - Pencarian kode tiket atau nama barang.
  - Modal Tugaskan Teknisi.
  - Modal Tolak Laporan dengan alasan wajib.
- Kelola Data Ruangan di `/admin/rooms`: tambah, edit, hapus.
- Kelola Kategori Barang di `/admin/categories`: tambah, edit, hapus.
- Kelola Pengguna di `/admin/users`: tambah, edit, hapus akun Admin, Teknisi, dan Pelapor.
- Detail tiket lengkap dengan dokumentasi foto dan timeline.

### Teknisi

- Dashboard tiket yang ditugaskan kepada akun teknisi.
- Daftar Tugas Perbaikan di `/teknisi/tasks`:
  - Tab Menunggu Dikerjakan (`pending`).
  - Tab Sedang Diperbaiki (`in_progress`).
  - Tab Selesai (`resolved`).
- Detail tiket dengan panel Tindakan Teknisi:
  - Tombol Mulai Perbaikan untuk tiket `pending` yang ditugaskan kepadanya.
  - Form Selesaikan Perbaikan dengan catatan tindakan teknis, upload foto hasil,
    dan preview gambar sebelum dikirim.
- Timeline perubahan status dan perbandingan foto sebelum-sesudah.

### Pelapor

- Dashboard tiket milik sendiri.
- Membuat laporan di `/complaints/create`:
  - Pilih ruangan, kategori, nama barang, urgensi, dan deskripsi.
  - Upload foto kerusakan wajib dengan preview, maksimal 2MB.
- Daftar tiket milik sendiri di `/complaints` dengan filter status dan pencarian.
- Detail tiket, dokumentasi foto, dan timeline penanganan.

## Akun Demo

Semua akun menggunakan password: `password`

| Role | Nama | Email | Identitas |
| --- | --- | --- | --- |
| Admin | Waka Sarpras | `admin@sekolah.sch.id` | Staff Sarpras |
| Teknisi | Budi Santoso | `teknisi1@sekolah.sch.id` | Teknisi IT & Jaringan |
| Teknisi | Agus Setiawan | `teknisi2@sekolah.sch.id` | Teknisi Umum & Kelistrikan |
| Pelapor | Rina Aulia | `siswa1@sekolah.sch.id` | XII RPL 1 |
| Pelapor | Dewi Lestari | `guru1@sekolah.sch.id` | Guru Produktif |

Halaman login juga menyediakan tombol Isi Akun Demo untuk Admin, Teknisi, dan Pelapor.

## Menjalankan Secara Lokal

### Prasyarat

- PHP 8.3 atau lebih baru dengan ekstensi `pdo_mysql`, `fileinfo`, dan `gd`.
- Composer.
- Node.js 22 atau lebih baru dan npm.
- MySQL atau MariaDB yang berjalan di `127.0.0.1:3306`.
- MySQL XAMPP dapat digunakan. Jalankan `C:\xampp\mysql_start.bat` bila memakai XAMPP.

### 1. Menyiapkan Backend

```powershell
cd backend
composer install
copy .env.example .env
php artisan key:generate
```

Pastikan konfigurasi database pada `backend/.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=e_sarpras_sekolah
DB_USERNAME=root
DB_PASSWORD=
```

Buat database bila belum ada, lalu jalankan migrasi, seeder, dan storage link:

```sql
CREATE DATABASE e_sarpras_sekolah CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

```powershell
php artisan migrate:fresh --seed
php artisan storage:link
php artisan serve
```

Backend tersedia di `http://127.0.0.1:8000`.

### 2. Menyiapkan Frontend

Buka terminal baru:

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

Konfigurasi API pada `frontend/.env`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

Frontend tersedia di `http://localhost:5173`.

CORS backend mengizinkan origin `http://localhost:5173`. Nilai tersebut dapat
diubah melalui `FRONTEND_URL` pada `backend/.env`.

### 3. Login

Buka `http://localhost:5173/login`, pilih salah satu akun demo, lalu klik Masuk.

## Pengujian dan Build

Backend:

```powershell
cd backend
php artisan test
```

Frontend:

```powershell
cd frontend
npm run build
```

## Catatan

- File upload disimpan di `backend/storage/app/public/complaints/`.
- `php artisan storage:link` wajib dijalankan agar URL foto dapat diakses.
- Foto contoh pada data seed berupa referensi placeholder. Jika file fisik tidak
  tersedia, antarmuka menampilkan placeholder foto yang rapi.
- Folder `backend/.env`, `frontend/.env`, `backend/vendor`, `frontend/node_modules`,
  dan `backend/public/storage` tidak disimpan di Git.
