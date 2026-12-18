from django.core.exceptions import ValidationError
from django.db import models
from django.utils import timezone
from django.utils.text import slugify


def generate_unique_slug(instance, source_text: str) -> str:
    """Generate a unique slug for a model instance within field max_length."""
    max_length = instance._meta.get_field('slug').max_length
    base_slug = (slugify(source_text) or 'item')[:max_length].rstrip('-') or 'item'
    slug = base_slug
    model_class = instance.__class__
    counter = 2
    while model_class.objects.filter(slug=slug).exclude(pk=instance.pk).exists():
        suffix = f'-{counter}'
        trimmed = base_slug[: max_length - len(suffix)].rstrip('-') or 'item'
        slug = f'{trimmed}{suffix}'
        counter += 1
    return slug


class Profil(models.Model):
    class JenisOrganisasi(models.TextChoices):
        PRM = 'PRM', 'PRM (Pimpinan Ranting Muhammadiyah)'
        AUM_PENDIDIKAN = 'AUM_PENDIDIKAN', 'AUM Pendidikan'
        AUM_KESEHATAN = 'AUM_KESEHATAN', 'AUM Kesehatan'
        AUM_SOSIAL = 'AUM_SOSIAL', 'AUM Sosial'
        AUM_EKONOMI = 'AUM_EKONOMI', 'AUM Ekonomi'
        AUM_LAINNYA = 'AUM_LAINNYA', 'AUM Lainnya'

    nama = models.CharField(max_length=200)
    nama_singkat = models.CharField(max_length=80)
    jenis = models.CharField(
        max_length=30,
        choices=JenisOrganisasi.choices,
        default=JenisOrganisasi.AUM_EKONOMI,
    )
    organisasi_induk = models.CharField(max_length=200)
    tagline = models.CharField(max_length=255)
    tentang = models.TextField()
    sejarah = models.TextField()
    visi = models.TextField()
    misi = models.TextField(help_text='Tuliskan satu misi per baris.')
    alamat = models.TextField()
    telepon = models.CharField(max_length=50)
    email = models.EmailField()
    jam_layanan = models.CharField(max_length=150, blank=True)
    gambar_utama = models.ImageField(upload_to='profil/', blank=True, null=True)

    angka_1_label = models.CharField(max_length=100)
    angka_1_nilai = models.CharField(max_length=50)
    angka_2_label = models.CharField(max_length=100)
    angka_2_nilai = models.CharField(max_length=50)
    angka_3_label = models.CharField(max_length=100)
    angka_3_nilai = models.CharField(max_length=50)

    class Meta:
        verbose_name = 'Profil Organisasi'
        verbose_name_plural = 'Profil Organisasi'

    def clean(self):
        if not self.pk and Profil.objects.exists():
            raise ValidationError('Hanya boleh ada satu baris Profil Organisasi.')

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.nama


class Pengurus(models.Model):
    nama = models.CharField(max_length=150)
    jabatan = models.CharField(max_length=150)
    periode = models.CharField(max_length=50)
    foto = models.ImageField(upload_to='pengurus/', blank=True, null=True)
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['urutan', 'id']
        verbose_name = 'Pengurus'
        verbose_name_plural = 'Pengurus'

    def __str__(self) -> str:
        return f'{self.nama} ({self.jabatan})'


class Layanan(models.Model):
    nama = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    ringkasan = models.CharField(max_length=300)
    deskripsi = models.TextField()
    gambar = models.ImageField(upload_to='layanan/', blank=True, null=True)
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['urutan', 'id']
        verbose_name = 'Layanan / Program'
        verbose_name_plural = 'Layanan / Program'

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = generate_unique_slug(self, self.nama)
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.nama


class BeritaQuerySet(models.QuerySet):
    def terbit(self):
        """Return only published news whose publication date is not in the future."""
        return self.filter(
            status_terbit=Berita.Status.TERBIT,
            tanggal_terbit__lte=timezone.now(),
        )


class BeritaManager(models.Manager):
    def get_queryset(self):
        return BeritaQuerySet(self.model, using=self._db)

    def terbit(self):
        return self.get_queryset().terbit()


class Berita(models.Model):
    class Status(models.TextChoices):
        DRAF = 'draf', 'Draf'
        TERBIT = 'terbit', 'Terbit'

    judul = models.CharField(max_length=255)
    slug = models.SlugField(max_length=270, unique=True, blank=True)
    ringkasan = models.CharField(max_length=350)
    isi = models.TextField()
    gambar_sampul = models.ImageField(upload_to='berita/', blank=True, null=True)
    tanggal_terbit = models.DateTimeField(default=timezone.now)
    status_terbit = models.CharField(
        max_length=10,
        choices=Status.choices,
        default=Status.DRAF,
    )

    objects = BeritaManager()

    class Meta:
        ordering = ['-tanggal_terbit', '-id']
        verbose_name = 'Berita'
        verbose_name_plural = 'Berita'

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = generate_unique_slug(self, self.judul)
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.judul


class Agenda(models.Model):
    nama_kegiatan = models.CharField(max_length=255)
    waktu_mulai = models.DateTimeField()
    tempat = models.CharField(max_length=255)
    keterangan = models.TextField(blank=True)

    class Meta:
        ordering = ['waktu_mulai', 'id']
        verbose_name = 'Agenda'
        verbose_name_plural = 'Agenda'

    def __str__(self) -> str:
        return self.nama_kegiatan


class PesanMasuk(models.Model):
    nama = models.CharField(max_length=120)
    email = models.EmailField()
    subjek = models.CharField(max_length=200)
    pesan = models.TextField()
    waktu_kirim = models.DateTimeField(auto_now_add=True)
    sudah_dibaca = models.BooleanField(default=False)

    class Meta:
        ordering = ['-waktu_kirim', '-id']
        verbose_name = 'Pesan Masuk'
        verbose_name_plural = 'Pesan Masuk'

    def __str__(self) -> str:
        return f'{self.subjek} - {self.nama}'


class TautanTerkait(models.Model):
    nama = models.CharField(max_length=150)
    url = models.URLField()
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['urutan', 'id']
        verbose_name = 'Tautan Terkait'
        verbose_name_plural = 'Tautan Terkait'

    def __str__(self) -> str:
        return self.nama
