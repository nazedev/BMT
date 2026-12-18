from datetime import timedelta
from io import BytesIO

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.utils import timezone
from PIL import Image
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Agenda, Berita, Layanan, Pengurus, PesanMasuk, Profil, TautanTerkait

User = get_user_model()


def make_test_image(name: str = 'test.png') -> SimpleUploadedFile:
    buf = BytesIO()
    Image.new('RGB', (40, 40), color=(16, 110, 74)).save(buf, format='PNG')
    buf.seek(0)
    return SimpleUploadedFile(name, buf.read(), content_type='image/png')


class PortalAPITestCase(APITestCase):
    def setUp(self):
        self.profil = Profil.objects.create(
            nama='BMT Amanah Ummah',
            nama_singkat='BMT AUM',
            jenis=Profil.JenisOrganisasi.AUM_EKONOMI,
            organisasi_induk='PCM Kartasura / Lingkungan UMS',
            tagline='Lembaga Keuangan Mikro Syariah Amanah dan Profesional',
            tentang='Tentang BMT Amanah Ummah.',
            sejarah='Didirikan 5 Oktober 1999.',
            visi='Menjadi BMT yang sehat secara finansial.',
            misi='Memasyarakatkan ekonomi syariah.\nMembangun UKM produktif.',
            alamat='Jl. Slamet Riyadi No. 292, Gumpang, Kartasura, Sukoharjo',
            telepon='(0271) 744063',
            email='hrd@bmtaum.co.id',
            jam_layanan='Senin–Jumat, 08.00–15.00 WIB',
            angka_1_label='Tahun Berdiri',
            angka_1_nilai='1999',
            angka_2_label='Jaringan Kantor',
            angka_2_nilai='7',
            angka_3_label='Layanan Syariah',
            angka_3_nilai='12+',
        )
        self.pengurus = Pengurus.objects.create(
            nama='Faisal Abdul Haris, S.E.',
            jabatan='Ketua Pengurus',
            periode='2021–2025',
            urutan=1,
        )
        self.layanan = Layanan.objects.create(
            nama='Pembiayaan Modal Usaha',
            ringkasan='Pembiayaan syariah untuk UMKM.',
            deskripsi='Detail pembiayaan modal usaha berbasis akad syariah.',
            urutan=1,
        )
        self.tautan = TautanTerkait.objects.create(
            nama='PP Muhammadiyah',
            url='https://muhammadiyah.or.id',
            urutan=1,
        )
        now = timezone.now()
        self.berita_terbit = Berita.objects.create(
            judul='Rapat Anggota Tahunan BMT AUM',
            ringkasan='RAT tahunan berjalan lancar.',
            isi='Laporan pertanggungjawaban pengurus kepada anggota BMT AUM.',
            tanggal_terbit=now - timedelta(days=1),
            status_terbit=Berita.Status.TERBIT,
        )
        self.berita_draf = Berita.objects.create(
            judul='Berita Draf Internal',
            ringkasan='Masih draf.',
            isi='Konten draf yang belum boleh tampil.',
            tanggal_terbit=now - timedelta(days=1),
            status_terbit=Berita.Status.DRAF,
        )
        self.berita_masa_depan = Berita.objects.create(
            judul='Berita Terjadwal Masa Depan',
            ringkasan='Terjadwal.',
            isi='Konten terjadwal untuk minggu depan.',
            tanggal_terbit=now + timedelta(days=7),
            status_terbit=Berita.Status.TERBIT,
        )
        self.agenda_mendatang = Agenda.objects.create(
            nama_kegiatan='RAT Tutup Buku Tahun Ini',
            waktu_mulai=now + timedelta(days=10),
            tempat='Kantor Pusat BMT AUM',
            keterangan='Agenda tahunan anggota.',
        )
        self.agenda_selesai = Agenda.objects.create(
            nama_kegiatan='Bakti Sosial Ramadan',
            waktu_mulai=now - timedelta(days=30),
            tempat='Kartasura',
            keterangan='Pembagian bingkisan untuk dhuafa.',
        )

        self.staff_user = User.objects.create_user(
            username='staf_bmt',
            password='PasswordKuat123!',
            is_staff=True,
        )
        self.regular_user = User.objects.create_user(
            username='anggota_biasa',
            password='PasswordKuat123!',
            is_staff=False,
        )

    def test_public_endpoints_return_200(self):
        urls = [
            '/api/profil/',
            '/api/pengurus/',
            '/api/layanan/',
            f'/api/layanan/{self.layanan.slug}/',
            '/api/berita/',
            f'/api/berita/{self.berita_terbit.slug}/',
            '/api/agenda/?waktu=akan-datang',
            '/api/agenda/?waktu=selesai',
            '/api/tautan/',
            '/api/docs/',
        ]
        for url in urls:
            res = self.client.get(url)
            self.assertEqual(res.status_code, status.HTTP_200_OK, f'Gagal di {url}')

        profil_res = self.client.get('/api/profil/')
        self.assertIsInstance(profil_res.data, dict)
        self.assertEqual(profil_res.data['nama_singkat'], 'BMT AUM')

    def test_draft_and_future_news_hidden_and_404(self):
        res = self.client.get('/api/berita/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        slugs = [item['slug'] for item in res.data['results']]
        self.assertIn(self.berita_terbit.slug, slugs)
        self.assertNotIn(self.berita_draf.slug, slugs)
        self.assertNotIn(self.berita_masa_depan.slug, slugs)

        res_draf = self.client.get(f'/api/berita/{self.berita_draf.slug}/')
        self.assertEqual(res_draf.status_code, status.HTTP_404_NOT_FOUND)

        res_future = self.client.get(f'/api/berita/{self.berita_masa_depan.slug}/')
        self.assertEqual(res_future.status_code, status.HTTP_404_NOT_FOUND)

    def test_post_pesan_valid_returns_201_and_saves(self):
        payload = {
            'nama': 'Budi Santoso',
            'email': 'budi@example.com',
            'subjek': 'Informasi Simpanan Wadiah',
            'pesan': 'Assalamualaikum, saya ingin menanyakan syarat pembukaan rekening simpanan wadiah.',
        }
        res = self.client.post('/api/pesan/', payload, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(PesanMasuk.objects.count(), 1)

    def test_post_pesan_invalid_returns_400(self):
        payload = {
            'nama': 'A',
            'email': 'bukan-email',
            'subjek': 'Hi',
            'pesan': 'Terlalu pendek',
        }
        res = self.client.post('/api/pesan/', payload, format='json')
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('nama', res.data)
        self.assertIn('email', res.data)
        self.assertIn('pesan', res.data)

    def test_kelola_berita_without_token_returns_401(self):
        res = self.client.get('/api/kelola/berita/')
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_kelola_berita_staff_can_create_and_non_staff_gets_403(self):
        # Non-staff user gets 403
        self.client.force_authenticate(user=self.regular_user)
        res_forbidden = self.client.post(
            '/api/kelola/berita/',
            {
                'judul': 'Percobaan Non Staf',
                'ringkasan': 'Ringkasan',
                'isi': 'Isi berita percobaan non staf.',
                'status_terbit': 'terbit',
            },
            format='json',
        )
        self.assertEqual(res_forbidden.status_code, status.HTTP_403_FORBIDDEN)

        # Staff user gets 201 including image upload
        self.client.force_authenticate(user=self.staff_user)
        res_created = self.client.post(
            '/api/kelola/berita/',
            {
                'judul': 'Berita Baru Dengan Gambar',
                'ringkasan': 'Ringkasan berita baru.',
                'isi': 'Konten lengkap berita baru BMT Amanah Ummah.',
                'status_terbit': 'terbit',
                'gambar_sampul': make_test_image('berita.png'),
            },
            format='multipart',
        )
        self.assertEqual(res_created.status_code, status.HTTP_201_CREATED)
        self.assertIn('http://', res_created.data['gambar_sampul'])

    def test_kelola_pesan_mark_read_and_no_create(self):
        pesan = PesanMasuk.objects.create(
            nama='Siti Aminah',
            email='siti@example.com',
            subjek='Pertanyaan Pembiayaan',
            pesan='Mohon informasi persyaratan pengajuan pembiayaan modal usaha mikro.',
        )
        self.client.force_authenticate(user=self.staff_user)

        # POST tidak diizinkan di /api/kelola/pesan/
        res_post = self.client.post('/api/kelola/pesan/', {'nama': 'Test'}, format='json')
        self.assertEqual(res_post.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)

        # PATCH hanya boleh menandai sudah_dibaca, isi pesan tetap utuh
        res_patch = self.client.patch(
            f'/api/kelola/pesan/{pesan.id}/',
            {'sudah_dibaca': True, 'pesan': 'Diubah paksa'},
            format='json',
        )
        self.assertEqual(res_patch.status_code, status.HTTP_200_OK)
        pesan.refresh_from_db()
        self.assertTrue(pesan.sudah_dibaca)
        self.assertNotEqual(pesan.pesan, 'Diubah paksa')

    def test_unique_slug_for_duplicate_titles(self):
        b1 = Berita.objects.create(
            judul='Judul Kembar',
            ringkasan='Ringkasan 1',
            isi='Isi 1',
            status_terbit=Berita.Status.TERBIT,
        )
        b2 = Berita.objects.create(
            judul='Judul Kembar',
            ringkasan='Ringkasan 2',
            isi='Isi 2',
            status_terbit=Berita.Status.TERBIT,
        )
        self.assertEqual(b1.slug, 'judul-kembar')
        self.assertEqual(b2.slug, 'judul-kembar-2')

    def test_berita_pagination_and_search(self):
        now = timezone.now()
        for i in range(7):
            Berita.objects.create(
                judul=f'Berita Ekstra {i}',
                ringkasan=f'Ringkasan {i}',
                isi=f'Isi berita ekstra nomor {i}',
                tanggal_terbit=now - timedelta(hours=i + 1),
                status_terbit=Berita.Status.TERBIT,
            )
        res_page1 = self.client.get('/api/berita/')
        self.assertEqual(res_page1.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res_page1.data['results']), 6)
        self.assertIsNotNone(res_page1.data['next'])

        res_search = self.client.get('/api/berita/?search=Rapat')
        self.assertEqual(res_search.status_code, status.HTTP_200_OK)
        self.assertEqual(res_search.data['count'], 1)

    def test_jwt_login_and_bearer_header_auth(self):
        token_res = self.client.post(
            '/api/auth/token/',
            {'username': 'staf_bmt', 'password': 'PasswordKuat123!'},
            format='json',
        )
        self.assertEqual(token_res.status_code, status.HTTP_200_OK)
        access = token_res.data['access']
        self.assertIn('refresh', token_res.data)

        kelola_res = self.client.get(
            '/api/kelola/berita/',
            HTTP_AUTHORIZATION=f'Bearer {access}',
        )
        self.assertEqual(kelola_res.status_code, status.HTTP_200_OK)
        # Termasuk berita draf di endpoint kelola
        self.assertEqual(len(kelola_res.data), 3)

    def test_agenda_waktu_filter_and_ordering(self):
        now = timezone.now()
        Agenda.objects.create(
            nama_kegiatan='Agenda Mendatang Lebih Dekat',
            waktu_mulai=now + timedelta(days=2),
            tempat='Kartasura',
        )
        Agenda.objects.create(
            nama_kegiatan='Agenda Selesai Lebih Baru',
            waktu_mulai=now - timedelta(days=2),
            tempat='Sukoharjo',
        )

        upcoming = self.client.get('/api/agenda/?waktu=akan-datang').data
        self.assertEqual(len(upcoming), 2)
        self.assertEqual(upcoming[0]['nama_kegiatan'], 'Agenda Mendatang Lebih Dekat')

        past = self.client.get('/api/agenda/?waktu=selesai').data
        self.assertEqual(len(past), 2)
        self.assertEqual(past[0]['nama_kegiatan'], 'Agenda Selesai Lebih Baru')

    def test_root_index_returns_200_json(self):
        res = self.client.get('/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.json()['status'], 'ok')
        self.assertEqual(res.json()['endpoints']['docs'], '/api/docs/')

    def test_newly_published_berita_visible_immediately(self):
        """Regression test: BeritaPublikViewSet harus mengevaluasi timezone.now() per request."""
        baru = Berita.objects.create(
            judul='Berita Baru Setelah Server Berjalan',
            ringkasan='Ringkasan berita baru.',
            isi='Isi berita yang baru diterbitkan saat server sudah menyala.',
            tanggal_terbit=timezone.now(),
            status_terbit=Berita.Status.TERBIT,
        )
        res_list = self.client.get('/api/berita/')
        self.assertEqual(res_list.status_code, status.HTTP_200_OK)
        slugs = [item['slug'] for item in res_list.data['results']]
        self.assertIn(baru.slug, slugs)

        res_detail = self.client.get(f'/api/berita/{baru.slug}/')
        self.assertEqual(res_detail.status_code, status.HTTP_200_OK)
        self.assertEqual(res_detail.data['judul'], baru.judul)

    def test_long_duplicate_slug_respects_max_length(self):
        long_title = 'Judul Berita Sangat Panjang ' * 15
        b1 = Berita.objects.create(
            judul=long_title[:255],
            ringkasan='Ringkasan 1',
            isi='Isi 1',
            status_terbit=Berita.Status.TERBIT,
        )
        b2 = Berita.objects.create(
            judul=long_title[:255],
            ringkasan='Ringkasan 2',
            isi='Isi 2',
            status_terbit=Berita.Status.TERBIT,
        )
        max_len = Berita._meta.get_field('slug').max_length
        self.assertLessEqual(len(b1.slug), max_len)
        self.assertLessEqual(len(b2.slug), max_len)
        self.assertNotEqual(b1.slug, b2.slug)

    def test_kelola_berita_rejects_oversized_image(self):
        self.client.force_authenticate(user=self.staff_user)
        buf = BytesIO()
        Image.new('RGB', (40, 40), color=(12, 74, 66)).save(buf, format='PNG')
        oversized_bytes = buf.getvalue() + (b'\x00' * (4 * 1024 * 1024 + 1024))
        big_file = SimpleUploadedFile('besar.png', oversized_bytes, content_type='image/png')
        res = self.client.post(
            '/api/kelola/berita/',
            {
                'judul': 'Berita Gambar Terlalu Besar',
                'ringkasan': 'Ringkasan gambar besar.',
                'isi': 'Isi berita gambar terlalu besar.',
                'status_terbit': 'terbit',
                'gambar_sampul': big_file,
            },
            format='multipart',
        )
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('gambar_sampul', res.data)

    def test_pesan_masuk_admin_strictly_read_only(self):
        from django.contrib.admin.sites import AdminSite
        from django.test import RequestFactory
        from .admin import PesanMasukAdmin

        admin_view = PesanMasukAdmin(PesanMasuk, AdminSite())
        req = RequestFactory().get('/admin/')
        req.user = self.staff_user
        self.assertFalse(admin_view.has_add_permission(req))
        self.assertFalse(admin_view.has_change_permission(req))
        self.assertFalse(admin_view.has_delete_permission(req))
