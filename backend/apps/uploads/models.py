import uuid
from django.db import models
from django.conf import settings


class UploadedImage(models.Model):
    """
    Metadata for uploaded user face photos.
    Photo binaries are saved in private storage.
    """
    STATUS_CHOICES = (
        ('uploaded', 'Uploaded'),
        ('processing', 'Processing'),
        ('processed', 'Processed'),
        ('rejected', 'Rejected'),
        ('deleted', 'Deleted'),
    )

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False, db_column='id')
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='uploaded_images'
    )
    session = models.ForeignKey(
        'chat.ChatSession',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='photos',
        db_column='sesi_id'
    )
    storage_key = models.CharField(max_length=500, db_column='kunci_file')
    original_filename = models.CharField(max_length=255, db_column='nama_file')
    mime_type = models.CharField(max_length=100, db_column='tipe_file')
    file_size = models.BigIntegerField(db_column='ukuran_file')
    sha256_hash = models.CharField(max_length=64, blank=True, null=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='uploaded', db_column='status')
    created_at = models.DateTimeField(auto_now_add=True, db_column='dibuat_pada')
    deleted_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'foto'
        indexes = [
            models.Index(fields=['user', 'created_at']),
        ]

    def __str__(self):
        return f"Image {self.id} ({self.original_filename})"
