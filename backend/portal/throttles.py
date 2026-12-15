from rest_framework.throttling import AnonRateThrottle


class PesanRateThrottle(AnonRateThrottle):
    """Membatasi pengiriman pesan kontak publik per IP."""

    scope = 'pesan'
