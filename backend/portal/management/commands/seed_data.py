from datetime import datetime
from pathlib import Path

from django.core.files import File
from django.core.management.base import BaseCommand
from django.utils import timezone

from portal.models import (
    Agenda,
    Berita,
    Layanan,
    Pengurus,
    Profil,
    TautanTerkait,
)

ASSETS_DIR = Path(__file__).resolve().parents[2] / 'seed_assets'


def attach_asset(field, filename: str, force: bool = False) -> None:
    asset_path = ASSETS_DIR / filename
    if not asset_path.exists():
        return
    if field and not force:
        return
    with asset_path.open('rb') as f:
        field.save(filename, File(f), save=False)


class Command(BaseCommand):
    help = 'Mengisi database dengan data riil terverifikasi BMT Amanah Ummah (BMT AUM).'

    def add_arguments(self, parser):
        parser.add_argument(
            '--reset',
            action='store_true',
            help='Hapus data konten lama (kecuali pesan masuk) sebelum mengisi ulang.',
        )

    def handle(self, *args, **options):
        self.stdout.write('Memulai proses seed_data BMT Amanah Ummah (data riil bmtaum.co.id)...')
        force = bool(options.get('reset'))

        if force:
            Pengurus.objects.all().delete()
            Layanan.objects.all().delete()
            Berita.objects.all().delete()
            Agenda.objects.all().delete()
            TautanTerkait.objects.all().delete()

        # 1. Profil (Singleton) — sumber: bmtaum.co.id (tentang-bmt-aum, sejarah, visi-misi, contact)
        profil_defaults = {
            'nama': 'BMT Amanah Ummah',
            'nama_singkat': 'BMT AUM',
            'jenis': Profil.JenisOrganisasi.AUM_EKONOMI,
            'organisasi_induk': 'Lingkungan Universitas Muhammadiyah Surakarta (UMS) · Kab. Sukoharjo',
            'tagline': 'Menjadi Mitra Bisnis yang Profesional, Berintegritas & Bermanfaat bagi Ummat',
            'tentang': (
                'KSPPS BMT Amanah Ummah (BMT AUM) adalah lembaga keuangan mikro syariah berbadan hukum koperasi '
                'yang menghimpun dana anggota dalam bentuk simpanan dan menyalurkannya kembali melalui pembiayaan '
                'berbasis bagi hasil. BMT Amanah Ummah menjalankan dua pilar utama, yakni kegiatan bisnis (Tamwil) '
                'untuk mendukung permodalan usaha mikro dan UKM, serta kegiatan sosial (Maal) melalui pengelolaan '
                'zakat, infak, dan sedekah (ZIS) bagi masyarakat.'
            ),
            'sejarah': (
                'Berawal dari gagasan dosen-dosen Fakultas Agama Islam (FAI) Jurusan Syariah Universitas '
                'Muhammadiyah Surakarta (UMS) untuk membangun laboratorium perbankan Islam sebagai sarana belajar '
                'dan praktik perbankan syariah. Gagasan tersebut diwujudkan dalam bentuk Baitul Maal wat Tamwil '
                '(BMT) bernama BMT UMS dengan dukungan rektorat, para dekan di lingkungan UMS, serta tokoh '
                'masyarakat, sebelum berganti nama menjadi BMT Amanah Ummah.\n\n'
                'Pada 5 Oktober 1999, BMT Amanah Ummah resmi berdiri dan diresmikan oleh Firman Sofyan (Direktur '
                'BMI Cabang Semarang), Prof. Drs. H. Dochak Latief (Rektor UMS), dan Drs. Waston, M.Hum. (Dekan '
                'FAI UMS sekaligus Presiden Komisaris pertama), dengan modal awal Rp32.500.000,00.'
            ),
            'visi': 'Menjadi Mitra Bisnis yang Profesional, Berintegritas & Bermanfaat bagi Ummat.',
            'misi': (
                'Memasyarakatkan sistem ekonomi syariah & mengeliminir praktik-praktik ekonomi ribawi di tengah-tengah ummat.\n'
                'Menjadi BMT yang sehat secara finansial, bagus dalam pelayanan & harmonis dalam hubungan kelembagaan.\n'
                'Membangun masyarakat ekonomi produktif & berpihak kepada pengembangan UKM.\n'
                'Mendorong lahirnya muzakki baru dari kalangan mustahik.'
            ),
            'alamat': 'Jl. Slamet Riyadi No. 292, Gumpang, Kec. Kartasura, Kab. Sukoharjo, Jawa Tengah 57169',
            'telepon': '(0271) 744063',
            'email': 'recruitment@bmtaum.co.id',
            'jam_layanan': '',
            'angka_1_label': 'Tahun Berdiri',
            'angka_1_nilai': '1999',
            'angka_2_label': 'Jaringan Kantor',
            'angka_2_nilai': '8 Kantor',
            'angka_3_label': 'Produk Simpanan & Pembiayaan',
            'angka_3_nilai': '13 Produk',
        }
        profil = Profil.objects.first()
        if profil is None:
            profil = Profil.objects.create(**profil_defaults)
        else:
            for key, val in profil_defaults.items():
                setattr(profil, key, val)
        attach_asset(profil.gambar_utama, 'hero_bmt_aum.jpg', force=force)
        profil.save()

        # 2. Pengurus — sumber resmi: https://bmtaum.co.id/struktur/ (Bagan Struktur Periode 2026-2030)
        pengurus_data = [
            ('Prof. Dr. Waston, M.Hum.', 'Penasihat', '2026–2030', None, 1),
            ('Faisal Abdul Haris, S.E.', 'Ketua Pengurus', '2026–2030', 'pengurus_faisal.jpg', 2),
            ('Dr. Azhar Alam, Lc., S.E., M.SEI.', 'Sekretaris Pengurus', '2026–2030', 'pengurus_azhar_alam.jpg', 3),
            ('Dewi Silvia Hanna, S.E.', 'Bendahara Pengurus', '2026–2030', 'pengurus_dewi_silvia.jpg', 4),
            ('Dr. Chusniatun, M.Ag.', 'Ketua Pengawas', '2026–2030', 'pengurus_chusniatun.jpg', 5),
            ('Dr. Mahasri Shobahiya, M.Ag.', 'Anggota Pengawas', '2026–2030', 'pengurus_mahasri.jpg', 6),
            ('Dr. Muhammad Ali, S.Pd., M.Ag.', 'Anggota Pengawas', '2026–2030', 'pengurus_muhammad_ali.jpg', 7),
            ('Dr. Imron Rosyadi, M.Ag.', 'Ketua Dewan Pengawas Syariah (DPS)', '2026–2030', 'pengurus_imron_rosyadi.jpg', 8),
            ('Fauzan Hanif N. A., Lc., M.Sc.', 'Anggota Dewan Pengawas Syariah (DPS)', '2026–2030', 'pengurus_fauzan_hanif.jpg', 9),
            ('Neny Farida, A.Md.', 'Sekretaris Eksekutif', '2026–2030', None, 10),
            ('Andi Dwi Saputro, S.S.', 'Internal Audit', '2026–2030', None, 11),
            ('Bayu Ilyas, S.M.', 'Manajer Divisi Operasional', '2026–2030', 'pengurus_bayu_ilyas.jpg', 12),
            ("Bakhtiar Rifa'i, S.Pd.", 'Direktur Bisnis', '2026–2030', 'pengurus_bakhtiar.jpg', 13),
        ]
        for nama, jabatan, periode, foto_file, urutan in pengurus_data:
            pengurus, _ = Pengurus.objects.update_or_create(
                nama=nama,
                defaults={'jabatan': jabatan, 'periode': periode, 'urutan': urutan},
            )
            if foto_file:
                attach_asset(pengurus.foto, foto_file, force=force)
                pengurus.save()

        # 3. Layanan / Program — sumber: bmtaum.co.id
        layanan_data = [
            (
                'Simpanan Wadiah & Mudharabah Berhadiah',
                '8 produk simpanan syariah: Wadiah, SIM, SMP, IMB, SMS, Simpanan Umrah, Haji Mabrur, dan Qurban.',
                (
                    'BMT Amanah Ummah menyediakan 8 pilihan produk simpanan berbasis syariah: Simpanan Wadiah, '
                    'Simpanan Investasi Mudharabah (SIM), Simpanan Mudharabah Plus (SMP), Simpanan Investasi '
                    'Mudharabah Berjangka (IMB), Simpanan Multiguna Syariah (SMS), Simpanan Umrah, Simpanan Haji '
                    'Mabrur, dan Simpanan Qurban.\n\n'
                    'Melalui program Simpanan Berhadiah, anggota berkesempatan meraih apresiasi undian berhadiah '
                    'utama perjalanan ibadah umroh dan berbagai hadiah lainnya.'
                ),
                'layanan_simpanan.png',
                1,
            ),
            (
                'Pembiayaan Modal Usaha',
                'Fasilitas pembiayaan produktif berbasis akad syariah untuk mendukung permodalan pengusaha mikro dan UKM.',
                (
                    'Sejalan dengan misi membangun masyarakat ekonomi produktif dan berpihak pada pengembangan UKM, '
                    'layanan Pembiayaan Modal Usaha BMT Amanah Ummah membantu pedagang dan pelaku usaha mikro '
                    'memperoleh tambahan modal kerja melalui sistem bagi hasil syariah di 8 jaringan kantor layanan '
                    '(Kantor Pusat Kartasura serta Cabang Sukoharjo, Weru, Banyudono, Polokarto, Cepogo, Ampel, dan Ngemplak).'
                ),
                'layanan_modal_usaha.jpg',
                2,
            ),
            (
                'Pembiayaan Rumah dan Tanah',
                'Layanan pembiayaan kepemilikan rumah dan tanah sesuai prinsip syariah dengan angsuran tetap.',
                (
                    'Membantu anggota mewujudkan kepemilikan hunian maupun tanah melalui skema pembiayaan syariah '
                    'yang transparan dan bebas riba. Informasi persyaratan dan pengajuan dapat diakses langsung di '
                    'Kantor Pusat Kartasura maupun seluruh kantor cabang BMT Amanah Ummah.'
                ),
                'layanan_rumah.png',
                3,
            ),
            (
                'Pembiayaan Kendaraan Bermotor',
                'Pembiayaan kepemilikan sepeda motor dan mobil secara syariah untuk menunjang usaha serta keluarga.',
                (
                    'Layanan Pembiayaan Kendaraan Bermotor BMT Amanah Ummah dirancang bagi anggota yang membutuhkan '
                    'sarana transportasi roda dua maupun roda empat berbasis akad jual beli syariah.'
                ),
                'layanan_kendaraan.jpg',
                4,
            ),
            (
                'Pembiayaan Emas & Multiguna Syariah',
                'Cicil Emas Antam/perhiasan serta pembiayaan multiguna untuk pendidikan, rumah sakit, dan elektronik.',
                (
                    'BMT Amanah Ummah melayani Pembiayaan Emas dan Perhiasan (program Cicil Emas sebagai solusi '
                    'investasi syariah) serta Pembiayaan Multiguna untuk kebutuhan biaya pendidikan, rumah sakit, '
                    'perangkat elektronik, dan perlengkapan rumah tangga.'
                ),
                'layanan_emas.png',
                5,
            ),
            (
                'Program Baitul Maal & ZIS',
                'Pengelolaan Zakat, Infak, Sedekah (ZIS), ambulans gratis Solo Raya, bakti sosial, dan dakwah.',
                (
                    'Selain fungsi bisnis (Tamwil), BMT Amanah Ummah menjalankan kegiatan sosial melalui Baitul '
                    'Maal, meliputi penghimpunan dan penyaluran ZIS, layanan ambulans gratis untuk masyarakat Solo '
                    'Raya, bakti sosial cek kesehatan gratis, program Hapus Tato Sederek Hijrah, serta santunan '
                    'Ramadhan dan dakwah pendidikan.'
                ),
                None,
                6,
            ),
        ]
        for nama, ringkasan, deskripsi, asset_file, urutan in layanan_data:
            layanan, _ = Layanan.objects.update_or_create(
                nama=nama,
                defaults={
                    'ringkasan': ringkasan,
                    'deskripsi': deskripsi,
                    'urutan': urutan,
                },
            )
            if asset_file:
                attach_asset(layanan.gambar, asset_file, force=force)
                layanan.save()

        # 4. Berita (9 artikel riil dari arsip resmi bmtaum.co.id/wp-json/wp/v2/posts)
        tz = timezone.get_current_timezone()
        berita_data = [
            (
                'Rezeki Umroh Pedagang Sayur Melalui Simpanan Berhadiah',
                'Ibu Rumini, pedagang sayur di Pengging anggota Kantor Cabang Banyudono, meraih hadiah utama umroh dari Undian Simpanan Berhadiah BMT AUM.',
                (
                    'Ibu Rumini yang kesehariannya berdagang sayur di Pengging terpilih sebagai pemenang utama '
                    'Undian Simpanan Berhadiah berupa perjalanan ibadah umroh dari BMT Amanah Ummah.\n\n'
                    'Beliau sudah lama menabung di BMT Amanah Ummah Kantor Cabang Banyudono dengan menyisihkan '
                    'penghasilan sedikit demi sedikit setiap hari sebagai bekal dana di kemudian hari. '
                    'Sumber: bmtaum.co.id.'
                ),
                datetime(2026, 3, 4, 10, 31, tzinfo=tz),
                Berita.Status.TERBIT,
                'berita_umroh.jpg',
            ),
            (
                'Nyaman dan Aman Nabung di BMT Amanah Ummah',
                'Pengalaman Ibu Maryatun, anggota setia sejak tahun 2007 yang telah lebih dari 17 tahun merasakan manfaat layanan BMT AUM.',
                (
                    'Menabung membantu mempersiapkan kebutuhan di masa depan serta memberikan rasa aman dalam '
                    'menghadapi kondisi tak terduga. Komitmen BMT Amanah Ummah dalam memberikan layanan syariah '
                    'yang amanah dirasakan langsung oleh Ibu Maryatun, anggota setia yang telah bergabung sejak '
                    'tahun 2007.\n\n'
                    'Selama lebih dari 17 tahun, beliau merasakan manfaat nyata dari layanan simpanan dan pembiayaan '
                    'yang membantu mengelola keuangan keluarga dan usaha. Sumber: bmtaum.co.id.'
                ),
                datetime(2025, 8, 20, 9, 43, tzinfo=tz),
                Berita.Status.TERBIT,
                'berita_nabung.jpg',
            ),
            (
                'Lowongan Pekerjaan Front Office BMT Amanah Ummah',
                'Informasi rekrutmen posisi Front Office KSPPS BMT Amanah Ummah dengan pengiriman lamaran ke recruitment@bmtaum.co.id.',
                (
                    'KSPPS BMT Amanah Ummah membuka lowongan pekerjaan untuk posisi Front Office (FO) dengan '
                    'kualifikasi antara lain pendidikan minimal D3 semua jurusan (kecuali bidang kesehatan), '
                    'maksimal usia 25 tahun, tidak merokok, lancar membaca Al-Qur’an, jujur, teliti, memiliki '
                    'komunikasi yang baik, dan bersedia ditempatkan di seluruh cabang BMT AUM.\n\n'
                    'Lamaran dikirim ke Kantor Pusat KSPPS BMT Amanah Ummah Jl. Slamet Riyadi 292 Gumpang, '
                    'Kartasura, Sukoharjo atau via email recruitment@bmtaum.co.id. Sumber: bmtaum.co.id.'
                ),
                datetime(2023, 5, 23, 16, 11, tzinfo=tz),
                Berita.Status.TERBIT,
                'berita_loker_fo.png',
            ),
            (
                'BMT Amanah Ummah Turut Memeriahkan Festival Bazar Syariah UIN Raden Mas Said Surakarta',
                'Baitul Maal BMT AUM bersama FEBI UIN Raden Mas Said Surakarta menggelar cek kesehatan gratis bagi 71 mahasiswa dan dosen.',
                (
                    'Pada Selasa, 16 Mei 2023, BMT Amanah Ummah bekerja sama dengan Fakultas Ekonomi dan Bisnis '
                    'Islam (FEBI) UIN Raden Mas Said Surakarta menggelar layanan cek kesehatan gratis yang '
                    'dilaksanakan oleh bagian Baitul Maal di lapangan kampus bersamaan dengan Festival Bazar Syariah.\n\n'
                    'Kegiatan berlangsung mulai pukul 08.30 WIB hingga waktu Dzuhur dan diikuti 71 peserta terdiri '
                    'dari mahasiswa serta dosen untuk pemeriksaan tekanan darah (tensi) dan gula darah. '
                    'Sumber: bmtaum.co.id.'
                ),
                datetime(2023, 5, 16, 14, 44, tzinfo=tz),
                Berita.Status.TERBIT,
                None,
            ),
            (
                'Pengumuman Libur Pelayanan Idul Fitri 1444 H',
                'Informasi resmi jadwal libur pelayanan seluruh unit kerja KSPPS BMT Amanah Ummah pada Hari Raya Idul Fitri 1444 H.',
                (
                    'Sehubungan dengan peringatan Hari Raya Idul Fitri 1444 H / 2023 M, seluruh unit kerja KSPPS '
                    'BMT Amanah Ummah melaksanakan libur pelayanan pada tanggal 20 April s.d. 26 April 2023, dan '
                    'kembali membuka pelayanan kepada anggota pada Kamis, 27 April 2023. Sumber: bmtaum.co.id.'
                ),
                datetime(2023, 4, 19, 13, 49, tzinfo=tz),
                Berita.Status.TERBIT,
                'berita_idul_fitri.jpg',
            ),
            (
                'BMT Amanah Ummah Tebar Bingkisan Ramadhan untuk Guru BA/TK Aisyiyah Boyolali',
                'Penyaluran bingkisan Ramadhan oleh Baitul Maal BMT AUM bagi para pendidik BA/TK Aisyiyah se-Kecamatan Boyolali.',
                (
                    'Pada Kamis, 13 April 2023, dalam momentum bulan suci Ramadhan, BMT Amanah Ummah menyalurkan '
                    'program bingkisan Ramadhan untuk para guru Bustanul Athfal (BA) dan TK Aisyiyah se-Kecamatan '
                    'Boyolali sebagai wujud kepedulian terhadap para pendidik dan dakwah pendidikan. '
                    'Sumber: bmtaum.co.id.'
                ),
                datetime(2023, 4, 13, 14, 2, tzinfo=tz),
                Berita.Status.TERBIT,
                None,
            ),
            (
                'BMT Amanah Ummah Gelar Pemeriksaan Kesehatan Gratis bagi Warga Gatak Sukoharjo',
                'Relawan Baitul Maal BMT AUM menyelenggarakan pemeriksaan tensi dan gula darah gratis di Desa Klenisan, Geneng, Gatak.',
                (
                    'Baitul Maal BMT Amanah Ummah melaksanakan kegiatan pemeriksaan kesehatan gratis bagi warga '
                    'Desa Klenisan RT 02 RW 04, Geneng, Gatak, Sukoharjo bekerja sama dengan TK Islam Salsabila. '
                    'Petugas dan relawan Maal BMT Amanah Ummah melayani pemeriksaan tekanan darah dan gula darah '
                    'bagi masyarakat sekitar secara gratis. Sumber: bmtaum.co.id.'
                ),
                datetime(2023, 3, 13, 13, 57, tzinfo=tz),
                Berita.Status.TERBIT,
                None,
            ),
            (
                'Baksos Cek Kesehatan Gratis Warga Krungkeman Banyudono Boyolali',
                'Tim Kesehatan Baitul Maal BMT AUM menggelar baksos perdana di Kantor Cabang Banyudono untuk 30 warga sekitar.',
                (
                    'Pada Jumat, 27 Januari 2023, sebanyak 30 warga Desa Krungkeman, Ketaon, Banyudono dan '
                    'masyarakat sekitar mengikuti pemeriksaan kesehatan gratis di BMT AUM Kantor Cabang Banyudono, '
                    'Boyolali. Kegiatan ini merupakan bakti sosial perdana setelah relokasi kantor cabang tersebut. '
                    'Sumber: bmtaum.co.id.'
                ),
                datetime(2023, 1, 27, 11, 38, tzinfo=tz),
                Berita.Status.TERBIT,
                None,
            ),
            (
                'Keajaiban Sholat Dhuha',
                'Artikel tausiyah keislaman mengenai keutamaan ibadah sunnah sholat dhuha untuk meningkatkan keimanan dan akhlak.',
                (
                    'Islam menganjurkan umatnya tidak hanya melaksanakan ibadah wajib, tetapi juga memperbanyak '
                    'ibadah sunnah seperti sholat dhuha sebagai sarana mendekatkan diri kepada Allah SWT, '
                    'meningkatkan kualitas keimanan, serta menumbuhkan etos kerja dan keberkahan rezeki dalam '
                    'kehidupan sehari-hari. Sumber: bmtaum.co.id.'
                ),
                datetime(2022, 6, 28, 15, 58, tzinfo=tz),
                Berita.Status.TERBIT,
                'berita_sholat_dhuha.jpg',
            ),
        ]
        for judul, ringkasan, isi, tanggal, status_terbit, asset_file in berita_data:
            berita, _ = Berita.objects.update_or_create(
                judul=judul,
                defaults={
                    'ringkasan': ringkasan,
                    'isi': isi,
                    'tanggal_terbit': tanggal,
                    'status_terbit': status_terbit,
                },
            )
            if asset_file:
                attach_asset(berita.gambar_sampul, asset_file, force=force)
                berita.save()

        # 5. Agenda (100% kegiatan riil yang tercatat tanggal & tempatnya di bmtaum.co.id)
        agenda_data = [
            (
                'Penyerahan Hadiah Utama Umroh Simpanan Berhadiah',
                datetime(2026, 3, 4, 10, 0, tzinfo=tz),
                'Kantor Cabang Banyudono, Kabupaten Boyolali',
                'Pengumuman dan penyerahan hadiah utama umroh program Simpanan Berhadiah BMT Amanah Ummah.',
            ),
            (
                'Layanan Cek Kesehatan Gratis & Festival Bazar Syariah',
                datetime(2023, 5, 16, 8, 30, tzinfo=tz),
                'Lapangan Kampus UIN Raden Mas Said Surakarta',
                'Kolaborasi Baitul Maal BMT AUM bersama FEBI UIN Raden Mas Said Surakarta (71 peserta).',
            ),
            (
                'Libur Pelayanan Hari Raya Idul Fitri 1444 H',
                datetime(2023, 4, 20, 8, 0, tzinfo=tz),
                'Seluruh Unit Kerja KSPPS BMT Amanah Ummah',
                'Libur pelayanan 20–26 April 2023; layanan buka kembali Kamis, 27 April 2023.',
            ),
            (
                'Penyaluran Bingkisan Ramadhan Guru BA/TK Aisyiyah',
                datetime(2023, 4, 13, 9, 0, tzinfo=tz),
                'Kecamatan Boyolali, Kabupaten Boyolali',
                'Program Baitul Maal BMT Amanah Ummah menebar bingkisan Ramadhan untuk guru BA/TK Aisyiyah.',
            ),
            (
                'Pemeriksaan Kesehatan Gratis Warga Desa Klenisan Gatak',
                datetime(2023, 3, 13, 8, 30, tzinfo=tz),
                'Desa Klenisan RT 02 RW 04, Geneng, Gatak, Sukoharjo',
                'Pemeriksaan tekanan darah dan gula darah gratis oleh relawan Baitul Maal BMT AUM.',
            ),
            (
                'Baksos Cek Kesehatan Gratis Warga Krungkeman Banyudono',
                datetime(2023, 1, 27, 8, 30, tzinfo=tz),
                'BMT AUM Kantor Cabang Banyudono, Boyolali',
                'Bakti sosial pemeriksaan kesehatan gratis perdana pascarelokasi Kantor Cabang Banyudono.',
            ),
        ]
        for nama_kegiatan, waktu_mulai, tempat, keterangan in agenda_data:
            Agenda.objects.update_or_create(
                nama_kegiatan=nama_kegiatan,
                defaults={
                    'waktu_mulai': waktu_mulai,
                    'tempat': tempat,
                    'keterangan': keterangan,
                },
            )

        # 6. Tautan Terkait (semua URL terverifikasi HTTP 200)
        tautan_data = [
            ('PP Muhammadiyah', 'https://muhammadiyah.or.id', 1),
            ('PDM Kabupaten Sukoharjo', 'https://pdmsukoharjo.or.id', 2),
            ('Website Resmi BMT Amanah Ummah', 'https://bmtaum.co.id', 3),
            ('Universitas Muhammadiyah Surakarta', 'https://www.ums.ac.id', 4),
        ]
        for nama, url, urutan in tautan_data:
            TautanTerkait.objects.update_or_create(
                nama=nama,
                defaults={'url': url, 'urutan': urutan},
            )

        self.stdout.write(self.style.SUCCESS('Seed data terverifikasi BMT Amanah Ummah (2026–2030) selesai!'))
