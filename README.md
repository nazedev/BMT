# Website KSPPS BMT Amanah Ummah (BMT AUM)

Tugas 2 Pemrograman Web berbasis Framework (TIF1336). Proyek ini membangun website profil, layanan, berita, agenda, kontak, dan dashboard pengurus untuk **KSPPS BMT Amanah Ummah** dengan arsitektur terpisah: **Django 6 + Django REST Framework** sebagai backend API dan **Next.js (App Router)** sebagai frontend.

> [!IMPORTANT]
> Website ini dibuat untuk keperluan tugas kuliah Pemrograman Web berbasis Framework (TIF1336) dan bukan merupakan website resmi KSPPS BMT Amanah Ummah. Seluruh data riil bersumber dari publikasi resmi yang dicatat pada tabel sumber data di bawah.

---

## Anggota Kelompok dan Kontribusi

| No | Nama Lengkap | NIM | Akun GitHub |
| :---: | --- | :---: | --- |
| 1 | Ahmad Jordan Firdausi | `L200240053` | [@nazedev](https://github.com/nazedev) |
| 2 | Hanif Taufiq Fawwaz | `L200240069` | [@l200240069-HanifTF](https://github.com/l200240069-HanifTF) |

| Anggota | Ringkasan Kontribusi |
| --- | --- |
| Ahmad Jordan Firdausi | Setup monorepo, konfigurasi Django 6 + DRF (`uv`), 7 model data dan panel admin, autentikasi JWT, permission dan throttling, command `seed_data` riil beserta aset gambar, 16 unit test (`APITestCase`), `backend/Dockerfile`, `compose.yaml`, GitHub Actions CI, optimasi PostgreSQL serverless, deployment produksi dan DNS Cloudflare. |
| Hanif Taufiq Fawwaz | Inisialisasi Next.js App Router + Tailwind CSS + ikon `lucide-react`, helper API dual-URL (`React cache`) dan autentikasi JWT, layout responsif (`Navbar`, `Footer`, halaman 404 dan Error Boundary), halaman publik (`/`, `/profil`, `/layanan`, `/berita`, `/agenda`, `/kontak`), dashboard pengurus (`/masuk`, `/kelola`), `frontend/Dockerfile`, pengujian antarmuka, slide PDF, dan video demo. |

---

## Objek AUM dan Sumber Data Riil

| Atribut | Keterangan |
| --- | --- |
| **Nama Organisasi** | KSPPS BMT Amanah Ummah (BMT AUM) |
| **Jenis** | AUM Ekonomi (Lembaga Keuangan Mikro Syariah) |
| **Alamat Kantor Pusat** | Jl. Slamet Riyadi No. 292, Gumpang, Kec. Kartasura, Kab. Sukoharjo, Jawa Tengah 57169 |
| **Organisasi Induk / Akar Pendirian** | Lingkungan Universitas Muhammadiyah Surakarta (UMS), Kab. Sukoharjo |

### Tabel Sumber Data

| Jenis Data / Aset | Sumber Resmi | Tanggal Diambil |
| --- | --- | --- |
| Profil lembaga dan pilar Tamwil-Maal | [bmtaum.co.id/tentang-bmt-aum/](https://bmtaum.co.id/tentang-bmt-aum/) | 16 Desember 2026 |
| Sejarah pendirian (5 Oktober 1999, modal awal Rp32.500.000) | [bmtaum.co.id/sejarah/](https://bmtaum.co.id/sejarah/) | 16 Desember 2026 |
| Visi dan 4 poin Misi resmi | [bmtaum.co.id/visi-misi/](https://bmtaum.co.id/visi-misi/) | 16 Desember 2026 |
| Susunan 13 Pengurus, Pengawas, DPS, dan Manajemen + 10 potret resmi (Periode 2026-2030) | [bmtaum.co.id/struktur/](https://bmtaum.co.id/struktur/) (`STRUKTUR-ORGANISASI-BMT-AUM-2026-fix-scaled.png`) | 16 Desember 2026 |
| Kantor Pusat `(0271) 744063` dan 7 Kantor Cabang (Sukoharjo, Weru, Polokarto, Banyudono, Ngemplak, Cepogo, Ampel) | [bmtaum.co.id/contact/](https://bmtaum.co.id/contact/) dan halaman `kantor-cabang-*` | 16 Desember 2026 |
| Foto utama gedung dan ruang layanan (`Kantor-BMT-AUM-Cabang-Polokarto.png`, `BMT-AUM-Cabang-Cepogo.jpg`) | [bmtaum.co.id/kantor-cabang-polokarto/](https://bmtaum.co.id/kantor-cabang-polokarto/), [bmtaum.co.id/kantor-cabang-cepogo/](https://bmtaum.co.id/kantor-cabang-cepogo/) | 16 Desember 2026 |
| 13 Produk Simpanan dan Pembiayaan, Program Maal, serta materi promo resmi | [bmtaum.co.id](https://bmtaum.co.id/), [bmtaum.co.id/program-maal/](https://bmtaum.co.id/program-maal/) | 16 Desember 2026 |
| 9 Berita resmi, 6 catatan agenda terlaksana, dan dokumentasi non-sensitif | [bmtaum.co.id](https://bmtaum.co.id/) (`wp-json/wp/v2/posts`) | 16 Desember 2026 |
| Email publikasi resmi (`recruitment@bmtaum.co.id`) | [bmtaum.co.id/lowongan-pekerjaan-front-office/](https://bmtaum.co.id/lowongan-pekerjaan-front-office/) | 16 Desember 2026 |
| Tautan terkait resmi Persyarikatan (terverifikasi HTTP 200) | [muhammadiyah.or.id](https://muhammadiyah.or.id), [pdmsukoharjo.or.id](https://pdmsukoharjo.or.id), [ums.ac.id](https://www.ums.ac.id) | 16 Desember 2026 |
| Logo Muhammadiyah (digunakan tanpa diubah) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Muhammadiyah.svg) - K. H. Siradj Dahlan, vektor oleh Hibensis (CC BY-SA 4.0) | 4 Desember 2026 |

> [!NOTE]
> Jam layanan harian dan jadwal agenda mendatang tidak dicantumkan secara eksplisit pada situs resmi `bmtaum.co.id`. Sesuai ketentuan tugas, field terkait dibiarkan kosong di database dan ditampilkan sebagai "Belum tersedia" tanpa mengarang data. Seluruh foto medis, pasien, anak/siswa, serta data pribadi non-publik dikecualikan.

### Kode dan Aset yang Dipakai Ulang dari Tugas 1

Pola konfigurasi koneksi PostgreSQL (`dj-database-url`), penyajian file statis (`WhiteNoise`), konfigurasi object storage S3-compatible (`django-storages`), serta aset vektor `muhammadiyah_logo.svg` mengadaptasi konfigurasi dari proyek Tugas 1 kelompok sebelumnya pada repositori [`nazedev/PCM`](https://github.com/nazedev/PCM) (`Project Kelompok F` - Website PCM Kartasura).

---

## Arsitektur Sistem

```mermaid
flowchart LR
    U["Browser Pengguna"] -->|"HTTPS\nbmt-aum.ahmadjordan.my.id"| FE["Frontend\nNext.js App Router\n(Vercel)"]
    FE -->|"REST API + JWT Bearer\napi-bmt-aum.ahmadjordan.my.id"| BE["Backend API\nDjango 6 + DRF\n(Vercel Python Serverless)"]
    BE -->|"PostgreSQL\nTransaction Pooler :6543"| DB[("Database\nSupabase PostgreSQL")]
    BE -->|"S3 Protocol\ndjango-storages"| S3[("Object Storage\nSupabase Storage")]
```

### Struktur Monorepo

```text
.
├── backend/                 # Proyek Django 6 + Django REST Framework (uv)
│   ├── config/              # settings.py, urls.py, wsgi.py
│   ├── portal/              # models, admin, serializers, views, permissions, tests, seed_data
│   ├── Dockerfile
│   ├── .env.example
│   ├── pyproject.toml
│   └── uv.lock
├── frontend/                # Proyek Next.js (App Router, TypeScript, Tailwind CSS, lucide-react)
│   ├── app/                 # Halaman publik, dashboard (/masuk, /kelola), not-found.tsx, error.tsx
│   ├── components/          # Navbar, Footer, KontakForm, StatusMessage
│   ├── lib/                 # api.ts (dual-URL + React cache), utils.ts, auth.ts (JWT), types.ts
│   ├── Dockerfile
│   ├── .env.example
│   └── package-lock.json
├── .github/workflows/ci.yml # GitHub Actions CI (check & test backend + lint & build frontend)
├── compose.yaml             # Orkestrasi Docker (db Postgres 17 + api + web)
└── README.md
```

<details>
<summary>Daftar Ringkas Endpoint REST API</summary>

| Method | Endpoint | Akses | Keterangan |
| --- | --- | --- | --- |
| `GET` | `/` | Publik | Status layanan API dan tautan ke `/api/`, `/api/docs/`, `/api/schema/`, `/admin/` |
| `GET` | `/api/profil/` | Publik | Profil tunggal BMT Amanah Ummah (satu objek JSON) |
| `GET` | `/api/pengurus/` | Publik | Daftar 13 pengurus periode 2026-2030 sesuai urutan tampil |
| `GET` | `/api/layanan/` dan `/api/layanan/<slug>/` | Publik | Daftar dan detail layanan syariah |
| `GET` | `/api/berita/?page=&search=` | Publik | Berita terbit (6 per halaman, pencarian judul dan isi) |
| `GET` | `/api/berita/<slug>/` | Publik | Detail berita (draf atau tanggal masa depan mengembalikan 404) |
| `GET` | `/api/agenda/?waktu=akan-datang\|selesai` | Publik | Filter agenda mendatang (terdekat) atau terlaksana (terbaru) |
| `GET` | `/api/tautan/` | Publik | Daftar tautan terkait resmi |
| `POST` | `/api/pesan/` | Publik | Kirim pesan kontak (validasi per field, throttling 5/jam per IP) |
| `POST` | `/api/auth/token/` dan `/api/auth/token/refresh/` | Publik | Login JWT dan perpanjangan access token |
| `GET` | `/api/auth/me/` | Login | Informasi akun pengguna aktif (`is_staff`) |
| `GET/POST/PATCH/DELETE` | `/api/kelola/berita/` | Staf (`is_staff`) | CRUD berita termasuk draf dan unggah gambar (`multipart/form-data`) |
| `GET/PATCH` | `/api/kelola/pesan/` | Staf (`is_staff`) | Daftar pesan masuk dan menandai `sudah_dibaca` (isi tidak bisa diubah) |
| `GET` | `/api/docs/` dan `/api/schema/` | Publik | Swagger UI dan OpenAPI 3.0 Schema (`drf-spectacular`) |

</details>

---

## Cara Menjalankan di Laptop

### 1. Backend (`backend/`)

```bash
cd backend
cp .env.example .env
uv sync
uv run python manage.py migrate
uv run python manage.py seed_data
uv run python manage.py createsuperuser
uv run python manage.py runserver
```

- API Publik: `http://localhost:8000/api/`
- Swagger UI: `http://localhost:8000/api/docs/`
- Panel Admin Django: `http://localhost:8000/admin/`
- Pengujian otomatis (16 `APITestCase`):

```bash
uv run python manage.py test
```

### 2. Frontend (`frontend/`)

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

- Aplikasi Web: `http://localhost:3000`

---

## Cara Menjalankan dengan Docker

Dari direktori root repositori, jalankan satu perintah:

```bash
docker compose up --build
```

Pada terminal terpisah, isi data riil dan buat akun staf pengurus:

```bash
docker compose exec api uv run python manage.py seed_data
docker compose exec api uv run python manage.py createsuperuser
```

> [!TIP]
> Layanan `db` menggunakan PostgreSQL 17 dengan named volume `postgres_data` dan healthcheck `pg_isready`, sedangkan gambar unggahan backend disimpan pada named volume `media_data`. Setelah `docker compose down` lalu `docker compose up` kembali, seluruh data dan gambar unggahan tetap tersimpan.

---

## Penyimpanan Token Autentikasi

Dashboard `/kelola` menggunakan autentikasi JWT (`djangorestframework-simplejwt`) melalui header `Authorization: Bearer <token>` (bukan cookie, karena frontend dan backend berada pada subdomain berbeda).

| Aspek | Implementasi |
| --- | --- |
| **Lokasi Penyimpanan** | Access token dan refresh token disimpan di `localStorage` browser (`bmt_aum_access_token` dan `bmt_aum_refresh_token`) melalui modul `frontend/lib/auth.ts`. |
| **Risiko Keamanan** | Penyimpanan di `localStorage` memiliki risiko pencurian token melalui serangan Cross-Site Scripting (XSS) apabila skrip berbahaya berhasil dieksekusi di sisi klien. Mitigasi yang diterapkan meliputi escaping otomatis JSX React (tanpa `dangerouslySetInnerHTML`), pembatasan `CORS_ALLOWED_ORIGINS` secara ketat ke domain frontend resmi, verifikasi hak staf (`is_staff=True`) di sisi server, serta masa berlaku access token singkat (2 jam). |
| **Penanganan Token Kedaluwarsa** | Saat request ke `/api/kelola/*` menerima respons `401 Unauthorized`, wrapper `authFetch` secara otomatis meminta access token baru ke `POST /api/auth/token/refresh/` menggunakan refresh token. Jika refresh token juga sudah kedaluwarsa atau tidak valid, seluruh token di `localStorage` dihapus dan pengguna diarahkan kembali ke `/masuk`. |

---

## Environment Variables

> [!WARNING]
> Jangan pernah memasukkan nilai rahasia (`SECRET_KEY`, password database, atau kunci akses S3) ke dalam repositori Git. Gunakan file template `.env.example` sebagai rujukan dan atur seluruh nilai rahasia di dashboard platform produksi.

Template lengkap variabel environment tersedia di:
- Backend: [`backend/.env.example`](backend/.env.example)
- Frontend: [`frontend/.env.example`](frontend/.env.example)

| Layer | Variabel Utama | Keterangan |
| --- | --- | --- |
| Backend | `SECRET_KEY`, `DEBUG`, `ALLOWED_HOSTS`, `CSRF_TRUSTED_ORIGINS`, `CORS_ALLOWED_ORIGINS` | Wajib `DEBUG=False` di produksi; CORS hanya mengizinkan domain FE |
| Backend | `DATABASE_URL` | Kosong untuk SQLite lokal; diisi URI PostgreSQL Transaction Pooler (`:6543`) di produksi |
| Backend | `USE_S3_MEDIA`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_STORAGE_BUCKET_NAME`, `AWS_S3_ENDPOINT_URL`, `AWS_S3_REGION_NAME`, `AWS_S3_CUSTOM_DOMAIN` | Konfigurasi Supabase Storage S3 agar gambar unggahan permanen |
| Frontend | `NEXT_PUBLIC_API_URL`, `API_INTERNAL_URL` | URL publik API (browser) dan URL internal Docker (`http://api:8000`) |

---

## Deployment, Domain, dan Konfigurasi DNS

### URL Produksi dan Alasan Pemilihan Platform

| Komponen | Platform | URL Produksi |
| --- | --- | --- |
| Frontend (Root: `frontend/`) | Vercel (Next.js) | `https://bmt-aum.ahmadjordan.my.id` |
| Backend API (Root: `backend/`) | Vercel (Python WSGI) | `https://api-bmt-aum.ahmadjordan.my.id` |
| Dokumentasi API | Vercel (drf-spectacular) | `https://api-bmt-aum.ahmadjordan.my.id/api/docs/` |
| Database | Supabase | PostgreSQL (Transaction Pooler IPv4 port `6543`, `ap-southeast-1`) |
| Object Storage Media | Supabase Storage | Protokol S3 (`bmt-aum-media`, public bucket) |

**Alasan pemilihan platform:**
1. **Vercel (Frontend dan Backend):** Mendukung Next.js App Router dan Django Python Serverless dalam satu platform dengan cold start cepat (1-3 detik, menghindari jeda tidur 30-50 detik pada tier gratis platform kontainer) serta penerbitan SSL/HTTPS otomatis untuk domain kustom. Batas payload unggahan 4,5 MB di Vercel telah diantisipasi dengan validasi ukuran gambar maksimal 4 MB di dashboard `/kelola` dan serializer backend (`BeritaSerializer`).
2. **Supabase (PostgreSQL dan Storage S3):** Menyediakan database PostgreSQL terkelola (dengan Transaction Pooler IPv4 port `6543`, dipadukan dengan `conn_max_age=0`, `DISABLE_SERVER_SIDE_CURSORS=True`, dan `prepare_threshold=None` agar stabil pada arsitektur serverless) sekaligus object storage kompatibel S3 dalam satu proyek sehingga gambar unggahan tetap permanen setelah redeploy.
3. **Cloudflare DNS:** Menyediakan pengelolaan record DNS yang cepat dan stabil untuk domain pribadi `.my.id`.

### Informasi Domain dan Tabel Record DNS

- **Domain Pribadi:** `ahmadjordan.my.id`
- **Registrar:** **PT JC Indonesia** (ResellerCamp / Registrar resmi PANDI ID 1)
- **Pengelola DNS:** **Cloudflare**

| Tipe | Name / Subdomain | Target / Value | Proxy Status Cloudflare |
| :---: | --- | --- | :---: |
| `CNAME` | `bmt-aum` | `cname.vercel-dns.com` | DNS only |
| `CNAME` | `api-bmt-aum` | `cname.vercel-dns.com` | DNS only |

---

## Akun Demo Staf untuk Penilaian

> [!NOTE]
> Kredensial akun staf demo untuk pengujian halaman `/masuk` dan `/kelola` dikirim secara terpisah melalui Google Classroom saat pengumpulan tugas dan tidak dicantumkan di repositori ini.
