from rest_framework.permissions import BasePermission


class IsStaffUser(BasePermission):
    """Hanya mengizinkan pengguna terautentikasi dengan status is_staff=True."""

    message = 'Akses ditolak. Hanya pengurus berstatus staf yang diizinkan.'

    def has_permission(self, request, view) -> bool:
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_staff
        )
