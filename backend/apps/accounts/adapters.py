import re
import uuid
from typing import cast
from django.core.exceptions import ValidationError
from allauth.socialaccount.adapter import DefaultSocialAccountAdapter
from .models import User


def _generate_username_from_google(google_name: str, email: str = '') -> str:
    """
    Automatically derive username from the user's Google profile name.
    Keeps it clean and readable while guaranteeing uniqueness in `pengguna.nama`.
    """
    raw = (google_name or '').strip()
    if not raw and email:
        raw = email.split('@')[0]
    cleaned = re.sub(r'\s+', ' ', raw)[:90].strip() or 'Pengguna HairAI'
    candidate = cleaned
    while User.objects.filter(username__iexact=candidate).exists():
        candidate = f"{cleaned[:80]} {uuid.uuid4().hex[:4]}"
    return candidate


class HairAISocialAccountAdapter(DefaultSocialAccountAdapter):
    """
    Custom django-allauth adapter for Google OAuth 2.0:
    - Automatically sets username (`nama`) from Google profile name.
    - Stores `email`, `foto_profil` (`avatar_url`), `provider='google'`,
      `provider_id` (Google `sub`), and keeps `kata_sandi` NULL.
    - Safely connects verified Google email to an existing User account if one exists.
    """

    def populate_user(self, request, sociallogin, data):
        user = cast(User, super().populate_user(request, sociallogin, data))
        extra_data = sociallogin.account.extra_data or {}

        email = (data.get('email') or extra_data.get('email') or '').strip().lower()
        google_name = data.get('name') or extra_data.get('name') or ''
        picture = extra_data.get('picture')
        google_sub = str(extra_data.get('sub') or sociallogin.account.uid or '')

        user.username = _generate_username_from_google(google_name, email)
        if email:
            user.email = email
        if picture:
            user.avatar_url = picture
        user.provider = 'google'
        if google_sub:
            user.provider_id = google_sub
        user.password = None

        return user

    def save_user(self, request, sociallogin, form=None):
        user = cast(User, super().save_user(request, sociallogin, form=form))
        if user.provider == 'google' and user.password is not None:
            user.password = None
            user.save(update_fields=['password'])
        return user

    def pre_social_login(self, request, sociallogin):
        extra_data = sociallogin.account.extra_data or {}
        picture = extra_data.get('picture')
        google_sub = str(extra_data.get('sub') or sociallogin.account.uid or '')
        email = (extra_data.get('email') or '').strip().lower()
        auth_mode = getattr(request, '_google_auth_mode', 'login')

        # Reject registration attempt if this Google email already exists in `pengguna`
        if auth_mode == 'register' and (
            sociallogin.is_existing or (email and User.objects.filter(email__iexact=email).exists())
        ):
            raise ValidationError(
                'Email ini sudah terdaftar. Satu email hanya dapat digunakan untuk satu akun. Silakan masuk melalui halaman Masuk.'
            )

        if sociallogin.is_existing:
            existing_social_user = cast(User, sociallogin.user)
            update_fields = []
            if picture and existing_social_user.avatar_url != picture:
                existing_social_user.avatar_url = picture
                update_fields.append('avatar_url')
            if existing_social_user.provider != 'google':
                existing_social_user.provider = 'google'
                update_fields.append('provider')
            if google_sub and existing_social_user.provider_id != google_sub:
                existing_social_user.provider_id = google_sub
                update_fields.append('provider_id')
            if update_fields:
                existing_social_user.save(update_fields=update_fields)
            return

        # Only auto-connect if Google has verified the email
        email_verified = extra_data.get('email_verified', False)
        if not email or not email_verified:
            return

        try:
            existing_user = User.objects.get(email__iexact=email)
            update_fields = []
            if picture and not existing_user.avatar_url:
                existing_user.avatar_url = picture
                update_fields.append('avatar_url')
            if google_sub and not existing_user.provider_id:
                existing_user.provider_id = google_sub
                update_fields.append('provider_id')
            if update_fields:
                existing_user.save(update_fields=update_fields)
            sociallogin.connect(request, existing_user)
        except User.DoesNotExist:
            pass
