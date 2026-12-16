# Website BMT Amanah Ummah (BMT AUM)

Tugas 2 — Pemrograman Web berbasis Framework (TIF1336)  
Arsitektur terpisah: **Django 6 + Django REST Framework** (Backend API) dan **Next.js App Router** (Frontend).

---

## Anggota Kelompok

| No | Nama | NIM | Akun GitHub |
|---|---|---|---|
| 1 | Ahmad Jordan Firdausi | L200240053 | [@nazedev](https://github.com/nazedev) |
| 2 | Hanif Taufiq Fawwaz | L200240069 | [@l200240069-HanifTF](https://github.com/l200240069-HanifTF) |

### Tabel Kontribusi
| Anggota | Kontribusi |
|---|---|
| Ahmad Jordan Firdausi | Setup monorepo, model & admin Django, REST API DRF, `seed_data`, unit test, `backend/Dockerfile`, `compose.yaml`, GitHub Actions CI, deployment & DNS Cloudflare |
| Hanif Taufiq Fawwaz | Frontend Next.js App Router (layout, halaman publik, dashboard `/masuk` & `/kelola`), `frontend/Dockerfile`, pengujian responsif, dokumentasi, slide PDF & video demo |

---

## Objek AUM yang Dipilih

- **Nama:** BMT Amanah Ummah (BMT AUM)
- **Jenis:** AUM Ekonomi (Lembaga Keuangan Mikro Syariah)
- **Wilayah:** Jl. Slamet Riyadi No. 292, Gumpang, Kec. Kartasura, Kab. Sukoharjo, Jawa Tengah 57169
- **Organisasi Induk:** PDM Kabupaten Sukoharjo / Lingkungan Universitas Muhammadiyah Surakarta (PCM Kartasura)

### Tabel Sumber Data Riil

Seluruh data pada website ini bersumber dari publikasi resmi di internet (tidak ada data karangan dan tidak menampilkan data pribadi/pasien/anak):

| Data | Sumber | Tanggal Diambil |
|---|---|---|
| Profil & tentang lembaga (Tamwil & Maal) | [bmtaum.co.id/tentang-bmt-aum/](https://bmtaum.co.id/tentang-bmt-aum/) | 6 Desember 2026 |
| Sejarah pendirian (5 Oktober 1999, modal awal Rp32.500.000) | [bmtaum.co.id/sejarah/](https://bmtaum.co.id/sejarah/) | 6 Desember 2026 |
| Visi & 4 Misi resmi | [bmtaum.co.id/visi-misi/](https://bmtaum.co.id/visi-misi/) | 6 Desember 2026 |
| Susunan 13 Pengurus, Pengawas, DPS, Direksi & Kabag (2021–2025) | [bmtaum.co.id/struktur/](https://bmtaum.co.id/struktur/) | 6 Desember 2026 |
| Daftar 8 kantor layanan (1 Pusat + 7 Cabang) & 13 produk simpanan/pembiayaan + Program Maal | [bmtaum.co.id](https://bmtaum.co.id/) & [bmtaum.co.id/program-maal/](https://bmtaum.co.id/program-maal/) | 6 Desember 2026 |
| 9 Berita resmi, 6 catatan agenda terlaksana, & gambar non-sensitif | [bmtaum.co.id](https://bmtaum.co.id/) (`wp-json/wp/v2/posts`) | 6 Desember 2026 |
| Alamat Kantor Pusat, telepon `(0271) 744063`, email `recruitment@bmtaum.co.id` | [bmtaum.co.id/contact/](https://bmtaum.co.id/contact/) & pengumuman lowongan resmi | 6 Desember 2026 |
| Tautan resmi induk & persyarikatan | [muhammadiyah.or.id](https://muhammadiyah.or.id), [pdmsukoharjo.or.id](https://pdmsukoharjo.or.id), [ums.ac.id](https://www.ums.ac.id) | 6 Desember 2026 |
| Logo Muhammadiyah (tidak diubah) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Muhammadiyah.svg) — K. H. Siradj Dahlan, vektor oleh Hibensis (CC BY-SA 4.0) | 4 Desember 2026 |

> **Catatan data yang belum tersedia:** Jam layanan harian dan jadwal agenda mendatang tidak dipublikasikan secara eksplisit pada situs resmi `bmtaum.co.id`, sehingga pada database dibiarkan kosong dan ditampilkan sebagai *"Belum tersedia"* sesuai ketentuan tugas (tidak mengarang data).

### Referensi / Kode yang Dipakai Ulang dari Tugas 1
- Pola konfigurasi koneksi PostgreSQL (`dj-database-url`), `WhiteNoise`, penyimpanan media S3-compatible (`django-storages`), serta file vektor `muhammadiyah_logo.svg` merujuk pada proyek Tugas 1 kelompok sebelumnya (`Project Kelompok F` — Website PCM Kartasura).

---

## Arsitektur Sistem

```
[ Browser Pengguna ]
        │  HTTPS (https://bmt-aum.ahmadjordan.my.id)
        ▼
[ Frontend: Next.js App Router (Vercel) ]
        │  REST API + JWT Bearer Token (https://api.bmt-aum.ahmadjordan.my.id)
        ▼
[ Backend: Django 6 + DRF + Gunicorn (Render / Railway) ]
        ├──► [ Database: PostgreSQL (Supabase / Neon) ]
        └──► [ Object Storage: S3-compatible (Supabase Storage) ]
```

---

## Cara Menjalankan di Laptop (Pengembangan)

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
- Dokumentasi Swagger UI: `http://localhost:8000/api/docs/`
- OpenAPI Schema: `http://localhost:8000/api/schema/`
- Panel Admin Django: `http://localhost:8000/admin/`
- Jalankan 11 automated tests (`APITestCase`): `uv run python manage.py test`

### 2. Frontend (`frontend/`)
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```
- Frontend: `http://localhost:3000`

---

## Cara Menjalankan dengan Docker

Dari root folder repositori (tidak perlu langkah manual sebelumnya):
```bash
docker compose up --build
```
Pada terminal terpisah, isi data riil dan buat akun staf pengurus:
```bash
docker compose exec api uv run python manage.py seed_data
docker compose exec api uv run python manage.py createsuperuser
```
- Frontend: `http://localhost:3000`
- API & Swagger UI: `http://localhost:8000/api/` · `http://localhost:8000/api/docs/`

---

## Penyimpanan Token Autentikasi (Dashboard `/kelola`)

- **Lokasi penyimpanan:** Access token dan refresh token JWT (`djangorestframework-simplejwt`) disimpan di **`localStorage`** browser (`bmt_aum_access_token` dan `bmt_aum_refresh_token`), lalu dikirim ke backend melalui header `Authorization: Bearer <token>` (bukan cookie, karena frontend dan backend berada di domain/subdomain terpisah).
- **Risiko keamanan:** Penyimpanan di `localStorage` rentan terhadap serangan **Cross-Site Scripting (XSS)** apabila terdapat skrip berbahaya yang tereksekusi di browser. Mitigasinya meliputi escaping otomatis JSX React (tanpa `dangerouslySetInnerHTML`), pembatasan `CORS_ALLOWED_ORIGINS` hanya ke domain frontend resmi, verifikasi hak akses staf (`is_staff=True`) di backend, serta masa berlaku access token yang singkat (2 jam).
- **Saat token kedaluwarsa:** Ketika endpoint `/api/kelola/*` mengembalikan `401 Unauthorized`, helper `authFetch` otomatis mencoba memperbarui access token melalui `POST /api/auth/token/refresh/` menggunakan refresh token. Jika refresh token juga kedaluwarsa atau tidak valid, seluruh token di `localStorage` dibersihkan dan pengguna diarahkan kembali ke `/masuk`.

---

## Environment Variables

Daftar seluruh variabel environment (tanpa nilai rahasia) tersedia pada:
- [`backend/.env.example`](backend/.env.example)
- [`frontend/.env.example`](frontend/.env.example)

---

## Deployment, Domain & DNS *(Lengkapi Nilai Target Setelah Deploy)*

- **Frontend (Vercel — Root Directory: `frontend`):** `https://bmt-aum.ahmadjordan.my.id`
- **Backend API (Render — Root Directory: `backend`, Docker):** `https://api.bmt-aum.ahmadjordan.my.id`
- **Swagger UI Produksi:** `https://api.bmt-aum.ahmadjordan.my.id/api/docs/`
- **Database & Object Storage:** Supabase PostgreSQL (Session Pooler IPv4) + Supabase Storage (S3 Protocol, public bucket)
- **Alasan pemilihan platform:** Vercel mendukung Next.js App Router secara native dengan HTTPS otomatis; Render mendukung deployment langsung dari `backend/Dockerfile` dengan custom domain HTTPS; Supabase menyediakan PostgreSQL dan S3-compatible object storage permanen dalam satu dashboard; Cloudflare menyediakan manajemen DNS cepat.
- **Domain Pribadi:** `ahmadjordan.my.id`
- **Registrar / DNS Manager:** Registrar PANDI · DNS dikelola di **Cloudflare**

| Tipe | Host / Subdomain | Target / Value | Proxy Cloudflare |
|---|---|---|---|
| `CNAME` | `bmt-aum` | `cname.vercel-dns.com` | DNS only |
| `CNAME` | `api.bmt-aum` | `*(hostname Render)*` | DNS only |

---

## Akun Demo Staf untuk Penilaian
*(Dikirim terpisah saat pengumpulan di Google Classroom; tidak di-commit ke repositori).*
