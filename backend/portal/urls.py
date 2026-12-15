from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .views import (
    AgendaViewSet,
    AuthMeView,
    BeritaPublikViewSet,
    KelolaBeritaViewSet,
    KelolaPesanViewSet,
    LayananViewSet,
    PengurusViewSet,
    PesanPublikViewSet,
    ProfilViewSet,
    TautanTerkaitViewSet,
)

router = DefaultRouter()
router.register('profil', ProfilViewSet, basename='profil')
router.register('pengurus', PengurusViewSet, basename='pengurus')
router.register('layanan', LayananViewSet, basename='layanan')
router.register('berita', BeritaPublikViewSet, basename='berita')
router.register('agenda', AgendaViewSet, basename='agenda')
router.register('tautan', TautanTerkaitViewSet, basename='tautan')
router.register('pesan', PesanPublikViewSet, basename='pesan')
router.register('kelola/berita', KelolaBeritaViewSet, basename='kelola-berita')
router.register('kelola/pesan', KelolaPesanViewSet, basename='kelola-pesan')

urlpatterns = [
    path('auth/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/me/', AuthMeView.as_view(), name='auth_me'),
    path('', include(router.urls)),
]
