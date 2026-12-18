from rest_framework import serializers

from .models import (
    Agenda,
    Berita,
    Layanan,
    Pengurus,
    PesanMasuk,
    Profil,
    TautanTerkait,
)


class ProfilSerializer(serializers.ModelSerializer):
    jenis_display = serializers.CharField(source='get_jenis_display', read_only=True)
    misi_list = serializers.SerializerMethodField()

    class Meta:
        model = Profil
        fields = [
            'id',
            'nama',
            'nama_singkat',
            'jenis',
            'jenis_display',
            'organisasi_induk',
            'tagline',
            'tentang',
            'sejarah',
            'visi',
            'misi',
            'misi_list',
            'alamat',
            'telepon',
            'email',
            'jam_layanan',
            'gambar_utama',
            'angka_1_label',
            'angka_1_nilai',
            'angka_2_label',
            'angka_2_nilai',
            'angka_3_label',
            'angka_3_nilai',
        ]

    def get_misi_list(self, obj: Profil) -> list[str]:
        return [baris.strip() for baris in obj.misi.splitlines() if baris.strip()]


class PengurusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pengurus
        fields = ['id', 'nama', 'jabatan', 'periode', 'foto', 'urutan']


class LayananSerializer(serializers.ModelSerializer):
    class Meta:
        model = Layanan
        fields = ['id', 'nama', 'slug', 'ringkasan', 'deskripsi', 'gambar', 'urutan']


MAX_IMAGE_UPLOAD_BYTES = 4 * 1024 * 1024  # 4 MB (aman untuk batas payload Vercel)


class BeritaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Berita
        fields = [
            'id',
            'judul',
            'slug',
            'ringkasan',
            'isi',
            'gambar_sampul',
            'tanggal_terbit',
            'status_terbit',
        ]
        read_only_fields = ['id', 'slug']

    def validate_gambar_sampul(self, value):
        if value and value.size > MAX_IMAGE_UPLOAD_BYTES:
            raise serializers.ValidationError('Ukuran gambar sampul maksimal 4 MB.')
        return value


class AgendaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Agenda
        fields = ['id', 'nama_kegiatan', 'waktu_mulai', 'tempat', 'keterangan']


class TautanTerkaitSerializer(serializers.ModelSerializer):
    class Meta:
        model = TautanTerkait
        fields = ['id', 'nama', 'url', 'urutan']


class PesanMasukSerializer(serializers.ModelSerializer):
    class Meta:
        model = PesanMasuk
        fields = ['id', 'nama', 'email', 'subjek', 'pesan', 'waktu_kirim']
        read_only_fields = ['id', 'waktu_kirim']

    def validate_nama(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError('Nama pengirim minimal 2 karakter.')
        return cleaned

    def validate_subjek(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 3:
            raise serializers.ValidationError('Subjek pesan minimal 3 karakter.')
        return cleaned

    def validate_pesan(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 20:
            raise serializers.ValidationError('Isi pesan minimal 20 karakter.')
        return cleaned


class KelolaPesanSerializer(serializers.ModelSerializer):
    class Meta:
        model = PesanMasuk
        fields = ['id', 'nama', 'email', 'subjek', 'pesan', 'waktu_kirim', 'sudah_dibaca']
        read_only_fields = ['id', 'nama', 'email', 'subjek', 'pesan', 'waktu_kirim']
