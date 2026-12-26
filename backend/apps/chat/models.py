import uuid
from django.db import models
from django.conf import settings


class ChatSession(models.Model):
    """
    Chat session entity per ERD.md & PRD.md FR-12.
    Mandatory style_category ('male' or 'female').
    """
    CATEGORY_CHOICES = (
        ('male', 'Male'),
        ('female', 'Female'),
    )

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False, db_column='id')
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='chat_sessions',
        db_column='pengguna_id'
    )
    title = models.CharField(max_length=150, default='Konsultasi Gaya Rambut', db_column='judul')
    style_category = models.CharField(
        max_length=20,
        choices=CATEGORY_CHOICES,
        db_column='kategori_gaya',
        help_text="Kategori gaya rambut wajib dipilih di awal sesi dan tidak dapat diubah"
    )
    is_archived = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True, db_column='dibuat_pada')
    updated_at = models.DateTimeField(auto_now=True, db_column='diubah_pada')

    class Meta:
        db_table = 'sesi_chat'
        indexes = [
            models.Index(fields=['user', 'updated_at']),
        ]

    def __str__(self):
        return f"Session {self.id} ({self.style_category}) - {self.title}"


class ChatMessage(models.Model):
    """
    Individual message in a consultation chat session.
    """
    ROLE_CHOICES = (
        ('user', 'User'),
        ('assistant', 'Assistant'),
        ('system', 'System'),
    )
    TYPE_CHOICES = (
        ('text', 'Text'),
        ('image', 'Image'),
        ('analysis_result', 'Analysis Result'),
    )

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False, db_column='id')
    session = models.ForeignKey(
        ChatSession,
        on_delete=models.CASCADE,
        related_name='messages',
        db_column='sesi_id'
    )
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, db_column='pengirim')
    content = models.TextField(null=True, blank=True, db_column='isi_pesan')
    foto = models.ForeignKey(
        'uploads.UploadedImage',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='chat_messages',
        db_column='foto_id'
    )
    message_type = models.CharField(max_length=20, choices=TYPE_CHOICES, default='text')
    metadata = models.JSONField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_column='dibuat_pada')

    class Meta:
        db_table = 'pesan_chat'
        indexes = [
            models.Index(fields=['session', 'created_at']),
        ]

    def __str__(self):
        return f"[{self.role}] {self.content[:30]}..."
