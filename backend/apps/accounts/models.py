import uuid
from django.db import models
from django.db.models.functions import Lower
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin, BaseUserManager


class UserManager(BaseUserManager):
    """Custom manager for HairAI User model."""

    def create_user(self, username, email=None, password=None, **extra_fields):
        if not username:
            raise ValueError('Username wajib diisi')
        if email:
            email = self.normalize_email(email).strip().lower()
        user = self.model(username=username, email=email, **extra_fields)
        if password:
            user.set_password(password)
        elif extra_fields.get('provider') == 'google':
            user.password = None
        else:
            user.set_unusable_password()
        user.save(using=self._db)
        return user

    def create_superuser(self, username, email=None, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('role', 'ADMIN')

        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser harus memiliki is_staff=True.')
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('Superuser harus memiliki is_superuser=True.')

        return self.create_user(username, email, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    """
    Custom User Model per ERD.md & PRD.md.
    Uses UUID as primary key.
    """
    ROLE_CHOICES = (
        ('USER', 'User'),
        ('ADMIN', 'Admin'),
    )

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False, db_column='id')
    username = models.CharField(max_length=100, unique=True, db_index=True, db_column='nama')
    email = models.EmailField(max_length=255, unique=True, null=True, blank=True, db_column='email')
    avatar_url = models.URLField(max_length=500, null=True, blank=True, db_column='foto_profil')
    password = models.CharField(max_length=255, null=True, blank=True, db_column='kata_sandi')
    provider = models.CharField(max_length=20, default='local', db_column='provider')
    provider_id = models.CharField(max_length=255, null=True, blank=True, db_index=True, db_column='provider_id')
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='USER')
    is_active = models.BooleanField(default=True, db_column='aktif')
    is_staff = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True, db_column='dibuat_pada')
    updated_at = models.DateTimeField(auto_now=True, db_column='diubah_pada')

    objects = UserManager()

    USERNAME_FIELD = 'username'
    REQUIRED_FIELDS = []

    class Meta:
        db_table = 'pengguna'
        verbose_name = 'User'
        verbose_name_plural = 'Users'
        constraints = [
            models.UniqueConstraint(
                Lower('email'),
                name='uniq_pengguna_email_ci',
                condition=models.Q(email__isnull=False),
            )
        ]

    def __str__(self):
        return self.username


class UserPreference(models.Model):
    """User style and maintenance preferences."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='preference')
    preferred_length = models.CharField(max_length=50, blank=True, null=True)
    maintenance_preference = models.CharField(max_length=50, blank=True, null=True)
    preferred_style_tags = models.JSONField(default=list, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'user_preferences'

    def __str__(self):
        return f"Preference of {self.user.username}"
