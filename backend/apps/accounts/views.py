import hashlib
import secrets
from django.conf import settings
from django.contrib.sessions.models import Session
from django.core.cache import cache
from django.core.exceptions import ValidationError
from django.core.mail import send_mail
from django.utils import timezone
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.contrib.auth import authenticate, login, logout
from rest_framework_simplejwt.tokens import RefreshToken
from allauth.socialaccount.providers.google.views import GoogleOAuth2Adapter
from allauth.socialaccount.providers.oauth2.client import OAuth2Client, OAuth2Error
from dj_rest_auth.registration.views import SocialLoginView
from config.responses import api_success_response, api_error_response
from .serializers import (
    RegisterSerializer,
    UserSerializer,
    UserPreferenceSerializer,
    PasswordResetRequestSerializer,
    PasswordResetConfirmSerializer,
)
from .models import User, UserPreference


class RegisterView(APIView):
    """
    POST /api/v1/auth/register/
    Registers a new user account.
    """
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            return api_success_response(
                data={'user': UserSerializer(user).data},
                message='Registrasi pengguna berhasil',
                status_code=201
            )
        error_list = []
        for field, errors in serializer.errors.items():
            for err in errors:
                error_list.append({'field': field, 'message': str(err)})
        return api_error_response(
            message='Validasi registrasi gagal',
            errors=error_list,
            status_code=400
        )


class LoginView(APIView):
    """
    POST /api/v1/auth/login/
    Logs in user and establishes session.
    """
    permission_classes = [AllowAny]

    def post(self, request):
        email = (request.data.get('email') or '').strip()
        username = (request.data.get('username') or '').strip()
        password = request.data.get('password')

        identifier = email or username
        if not identifier or not password:
            return api_error_response(
                message='Email dan kata sandi wajib diisi',
                errors=[{'field': 'credentials', 'message': 'Email dan kata sandi diperlukan'}],
                status_code=400
            )

        # Resolve email -> username for Django ModelBackend authentication
        auth_username = username
        if email or ('@' in identifier):
            from .models import User
            matched_user = User.objects.filter(email__iexact=identifier).first()
            if matched_user:
                auth_username = matched_user.username
            else:
                auth_username = ''

        user = authenticate(request, username=auth_username, password=password) if auth_username else None
        if user:
            if not user.is_active:
                return api_error_response(
                    message='Akun Anda dinonaktifkan',
                    errors=[{'field': 'account', 'message': 'Akun tidak aktif'}],
                    status_code=403
                )
            login(request, user)
            refresh = RefreshToken.for_user(user)
            return api_success_response(
                data={
                    'user': UserSerializer(user).data,
                    'tokens': {
                        'access': str(refresh.access_token),
                        'refresh': str(refresh),
                    }
                },
                message='Login berhasil',
                status_code=200
            )

        return api_error_response(
            message='Email atau kata sandi salah',
            errors=[{'field': 'credentials', 'message': 'Kredensial tidak valid'}],
            status_code=401
        )


class LogoutView(APIView):
    """
    POST /api/v1/auth/logout/
    Clears user session.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        logout(request)
        return api_success_response(
            message='Logout berhasil',
            status_code=200
        )


class MeView(APIView):
    """
    GET /api/v1/auth/me/
    Retrieves current authenticated user profile.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return api_success_response(
            data={'user': UserSerializer(request.user).data},
            message='Profil pengguna berhasil diambil',
            status_code=200
        )


class UserPreferenceView(APIView):
    """
    GET /api/v1/auth/preferences/
    PUT /api/v1/auth/preferences/
    Manage user preferences.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        pref, _ = UserPreference.objects.get_or_create(user=request.user)
        return api_success_response(
            data={'preferences': UserPreferenceSerializer(pref).data},
            message='Preferensi pengguna berhasil diambil',
            status_code=200
        )

    def put(self, request):
        pref, _ = UserPreference.objects.get_or_create(user=request.user)
        serializer = UserPreferenceSerializer(pref, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return api_success_response(
                data={'preferences': serializer.data},
                message='Preferensi berhasil diperbarui',
                status_code=200
            )
        return api_error_response(
            message='Validasi preferensi gagal',
            errors=[{'field': k, 'message': str(v)} for k, v in serializer.errors.items()],
            status_code=400
        )


class GoogleLoginView(SocialLoginView):
    """
    POST /api/v1/auth/google/
    Verifies Google OAuth 2.0 access_token, id_token, or authorization code via django-allauth
    and returns JWT access + refresh tokens along with user profile.
    """
    adapter_class = GoogleOAuth2Adapter
    callback_url = getattr(settings, 'GOOGLE_CALLBACK_URL', 'http://localhost:5173')
    client_class = OAuth2Client

    def post(self, request, *args, **kwargs):
        auth_mode = (request.data.get('mode') or 'login').strip().lower()
        setattr(request._request, '_google_auth_mode', auth_mode)
        try:
            return super().post(request, *args, **kwargs)
        except ValidationError as exc:
            msg = exc.messages[0] if getattr(exc, 'messages', None) else str(exc)
            return api_error_response(
                message=msg,
                errors=[{'field': 'email', 'message': msg}],
                status_code=400,
            )
        except OAuth2Error as exc:
            return api_error_response(
                message='Verifikasi token Google gagal. Silakan coba masuk kembali.',
                errors=[{'field': 'google_oauth', 'message': str(exc)}],
                status_code=400,
            )


class PasswordResetRequestView(APIView):
    """
    POST /api/v1/auth/password-reset/request/
    Generates a single-use secure random reset token (15-min TTL, stored as SHA-256 hash)
    for local accounts and sends a reset link email without revealing account existence.
    """
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = PasswordResetRequestSerializer(data=request.data)
        if not serializer.is_valid():
            return api_error_response(
                message='Format email tidak valid.',
                errors=[{'field': 'email', 'message': 'Masukkan alamat email yang valid.'}],
                status_code=400,
            )

        email = serializer.validated_data['email']
        user = User.objects.filter(email__iexact=email, is_active=True, provider='local').first()

        payload = {'expires_in_seconds': 900}
        if user:
            raw_token = secrets.token_urlsafe(32)
            token_hash = hashlib.sha256(raw_token.encode('utf-8')).hexdigest()
            cache_key = f"pwd_reset_token:{token_hash}"
            cache.set(cache_key, {'user_id': str(user.id)}, timeout=900)

            frontend_origin = getattr(settings, 'FRONTEND_ORIGIN', 'http://localhost:5173').rstrip('/')
            reset_link = f"{frontend_origin}/reset-password?token={raw_token}"

            email_host = getattr(settings, 'EMAIL_HOST', '')
            try:
                send_mail(
                    subject='Reset Kata Sandi HairAI',
                    message=(
                        f"Halo {user.username},\n\n"
                        f"Kami menerima permintaan untuk mengatur ulang kata sandi akun HairAI Anda.\n"
                        f"Klik tautan berikut untuk membuat kata sandi baru (berlaku 15 menit):\n"
                        f"{reset_link}\n\n"
                        f"Abaikan email ini jika Anda tidak meminta reset kata sandi."
                    ),
                    from_email=getattr(settings, 'DEFAULT_FROM_EMAIL', 'no-reply@hairai.local'),
                    recipient_list=[email],
                    fail_silently=False,
                )
            except Exception:
                pass

            if settings.DEBUG and not email_host:
                payload['dev_reset_link'] = reset_link

        return api_success_response(
            data=payload,
            message='Jika email tersebut terdaftar untuk akun manual, tautan reset kata sandi telah dikirim.',
            status_code=200,
        )


class PasswordResetConfirmView(APIView):
    """
    POST /api/v1/auth/password-reset/confirm/
    Validates single-use hashed token, updates password hash, and revokes old sessions.
    """
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        if not serializer.is_valid():
            error_list = [
                {'field': field, 'message': str(errs[0])}
                for field, errs in serializer.errors.items()
                if errs
            ]
            msg = error_list[0]['message'] if error_list else 'Data reset kata sandi tidak valid.'
            return api_error_response(message=msg, errors=error_list, status_code=400)

        raw_token = serializer.validated_data['token']
        new_password = serializer.validated_data['new_password']

        token_hash = hashlib.sha256(raw_token.encode('utf-8')).hexdigest()
        cache_key = f"pwd_reset_token:{token_hash}"
        cached = cache.get(cache_key)
        if not cached:
            return api_error_response(
                message='Tautan reset kata sandi tidak valid atau sudah kedaluwarsa.',
                errors=[{'field': 'token', 'message': 'Minta tautan reset kata sandi baru.'}],
                status_code=400,
            )

        # Single-use: consume token immediately
        cache.delete(cache_key)

        user = User.objects.filter(id=cached.get('user_id'), is_active=True, provider='local').first()
        if not user:
            return api_error_response(
                message='Akun tidak memenuhi syarat untuk reset kata sandi.',
                errors=[{'field': 'account', 'message': 'Akun tidak ditemukan atau login via Google.'}],
                status_code=400,
            )

        user.set_password(new_password)
        user.save(update_fields=['password', 'updated_at'])

        # Revoke old active Django sessions for this user
        user_id_str = str(user.id)
        for session in Session.objects.filter(expire_date__gte=timezone.now()):
            if str(session.get_decoded().get('_auth_user_id', '')) == user_id_str:
                session.delete()

        return api_success_response(
            data={'email': user.email},
            message='Kata sandi berhasil diperbarui. Silakan masuk dengan kata sandi baru Anda.',
            status_code=200,
        )
