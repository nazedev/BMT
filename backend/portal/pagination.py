from rest_framework.pagination import PageNumberPagination


class BeritaPagination(PageNumberPagination):
    """Pagination standar untuk daftar berita: 6 item per halaman."""

    page_size = 6
    page_size_query_param = None
