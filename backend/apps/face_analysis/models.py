import uuid
from django.db import models
from apps.uploads.models import UploadedImage


class FaceAnalysis(models.Model):
    """
    Face Analysis diagnostic output per ERD.md & PRD.md §9.1.
    """
    STATUS_CHOICES = (
        ('success', 'Success'),
        ('low_confidence', 'Low Confidence'),
        ('no_face', 'No Face'),
        ('failed', 'Failed'),
    )

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False, db_column='id')
    image = models.OneToOneField(
        UploadedImage,
        on_delete=models.CASCADE,
        related_name='face_analysis',
        db_column='foto_id'
    )
    model_version = models.CharField(max_length=50, default='yolo26n-v1', db_column='versi_model')
    predicted_shape = models.CharField(max_length=50, blank=True, null=True, db_column='bentuk_wajah')
    confidence = models.DecimalField(max_digits=5, decimal_places=4, null=True, blank=True, db_column='keyakinan')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='success', db_column='status')
    processing_ms = models.PositiveIntegerField(null=True, blank=True, db_column='waktu_proses')
    result_metadata = models.JSONField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_column='dibuat_pada')

    class Meta:
        db_table = 'analisis_wajah'
        indexes = [
            models.Index(fields=['predicted_shape', 'created_at']),
        ]

    def __str__(self):
        return f"Analysis {self.id} - {self.predicted_shape} ({self.confidence})"
