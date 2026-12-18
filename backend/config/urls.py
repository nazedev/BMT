from django.conf import settings
from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path, re_path
from django.views.static import serve
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView


def api_root_index(_request):
    return JsonResponse(
        {
            'service': 'API Website BMT Amanah Ummah (BMT AUM)',
            'status': 'ok',
            'endpoints': {
                'api': '/api/',
                'docs': '/api/docs/',
                'schema': '/api/schema/',
                'admin': '/admin/',
            },
        }
    )


urlpatterns = [
    path('', api_root_index, name='root-index'),
    path('admin/', admin.site.urls),
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
    path('api/', include('portal.urls')),
]

# Layani file media lokal (pengembangan & Docker dengan volume media_data saat DEBUG=False)
# Di produksi dengan USE_S3_MEDIA=True, media langsung dilayani dari object storage S3.
if not settings.USE_S3_MEDIA:
    urlpatterns += [
        re_path(r'^media/(?P<path>.*)$', serve, {'document_root': settings.MEDIA_ROOT}),
    ]
