from django.utils import timezone
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import filters, mixins, status, viewsets
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import (
    Agenda,
    Berita,
    Layanan,
    Pengurus,
    PesanMasuk,
    Profil,
    TautanTerkait,
)
from .pagination import BeritaPagination
from .permissions import IsStaffUser
from .serializers import (
    AgendaSerializer,
    BeritaSerializer,
    KelolaPesanSerializer,
    LayananSerializer,
    PengurusSerializer,
    PesanMasukSerializer,
    ProfilSerializer,
    TautanTerkaitSerializer,
)
from .throttles import PesanRateThrottle


class ProfilViewSet(viewsets.GenericViewSet):
    """Endpoint publik untuk profil organisasi (mengembalikan satu objek)."""

    queryset = Profil.objects.all()
    serializer_class = ProfilSerializer
    permission_classes = [AllowAny]

    @extend_schema(responses=ProfilSerializer)
    def list(self, request, *args, **kwargs):
        profil = self.get_queryset().first()
        if profil is None:
            return Response(
                {'detail': 'Profil organisasi belum tersedia.'},
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = self.get_serializer(profil)
        return Response(serializer.data)


class PengurusViewSet(viewsets.ReadOnlyModelViewSet):
    """Daftar pengurus/pimpinan organisasi sesuai urutan tampil."""

    queryset = Pengurus.objects.all()
    serializer_class = PengurusSerializer
    permission_classes = [AllowAny]


class LayananViewSet(viewsets.ReadOnlyModelViewSet):
    """Daftar dan detail layanan/program organisasi."""

    queryset = Layanan.objects.all()
    serializer_class = LayananSerializer
    permission_classes = [AllowAny]
    lookup_field = 'slug'


class BeritaPublikViewSet(viewsets.ReadOnlyModelViewSet):
    """Daftar berita terbit (6/halaman, mendukung pencarian) dan detail berita."""

    serializer_class = BeritaSerializer
    permission_classes = [AllowAny]
    lookup_field = 'slug'
    pagination_class = BeritaPagination
    filter_backends = [filters.SearchFilter]
    search_fields = ['judul', 'isi']

    def get_queryset(self):
        return Berita.objects.terbit()


@extend_schema(
    parameters=[
        OpenApiParameter(
            name='waktu',
            description='Filter waktu agenda: akan-datang atau selesai',
            required=False,
            type=str,
            enum=['akan-datang', 'selesai'],
        )
    ]
)
class AgendaViewSet(viewsets.ReadOnlyModelViewSet):
    """Daftar agenda kegiatan dengan filter waktu=akan-datang atau waktu=selesai."""

    serializer_class = AgendaSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        now = timezone.now()
        waktu = self.request.query_params.get('waktu')
        qs = Agenda.objects.all()
        if waktu == 'akan-datang':
            return qs.filter(waktu_mulai__gte=now).order_by('waktu_mulai', 'id')
        if waktu == 'selesai':
            return qs.filter(waktu_mulai__lt=now).order_by('-waktu_mulai', '-id')
        return qs.order_by('waktu_mulai', 'id')


class TautanTerkaitViewSet(viewsets.ReadOnlyModelViewSet):
    """Daftar tautan terkait resmi Persyarikatan Muhammadiyah."""

    queryset = TautanTerkait.objects.all()
    serializer_class = TautanTerkaitSerializer
    permission_classes = [AllowAny]


class PesanPublikViewSet(mixins.CreateModelMixin, viewsets.GenericViewSet):
    """Endpoint publik untuk mengirim pesan kontak (dibatasi throttling)."""

    queryset = PesanMasuk.objects.all()
    serializer_class = PesanMasukSerializer
    permission_classes = [AllowAny]
    throttle_classes = [PesanRateThrottle]


class KelolaBeritaViewSet(viewsets.ModelViewSet):
    """CRUD berita lengkap (termasuk draf dan unggah gambar) untuk pengguna staf."""

    queryset = Berita.objects.all()
    serializer_class = BeritaSerializer
    permission_classes = [IsStaffUser]
    parser_classes = [MultiPartParser, FormParser, JSONParser]


class KelolaPesanViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    viewsets.GenericViewSet,
):
    """Daftar pesan masuk dan menandai sudah dibaca (khusus staf, tanpa ubah isi)."""

    queryset = PesanMasuk.objects.all()
    serializer_class = KelolaPesanSerializer
    permission_classes = [IsStaffUser]
    http_method_names = ['get', 'patch', 'head', 'options']


class AuthMeView(APIView):
    """Mengembalikan informasi pengguna yang sedang login."""

    permission_classes = [IsAuthenticated]

    @extend_schema(responses={200: dict})
    def get(self, request):
        user = request.user
        return Response({
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'is_staff': user.is_staff,
        })
