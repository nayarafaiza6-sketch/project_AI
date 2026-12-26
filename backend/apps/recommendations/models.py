import uuid
from django.db import models
from django.conf import settings
from apps.face_analysis.models import FaceAnalysis
from apps.hairstyles.models import Hairstyle


class Recommendation(models.Model):
    """
    Hairstyle recommendations produced for a face analysis per ERD.md.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False, db_column='id')
    analysis = models.ForeignKey(
        FaceAnalysis,
        on_delete=models.CASCADE,
        related_name='recommendations',
        db_column='analisis_id'
    )
    hairstyle = models.ForeignKey(
        Hairstyle,
        on_delete=models.RESTRICT,
        related_name='recommendations',
        db_column='model_rambut_id'
    )
    rank = models.PositiveIntegerField(db_column='peringkat')
    score = models.DecimalField(max_digits=5, decimal_places=4, null=True, blank=True)
    explanation = models.TextField(blank=True, null=True, db_column='alasan')
    created_at = models.DateTimeField(auto_now_add=True, db_column='dibuat_pada')

    class Meta:
        db_table = 'rekomendasi'
        unique_together = ('analysis', 'rank')
        ordering = ['rank']

    def __str__(self):
        return f"Rank #{self.rank}: {self.hairstyle.name} for Analysis {self.analysis.id}"


class Feedback(models.Model):
    """User rating and feedback on a recommendation."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='feedbacks'
    )
    recommendation = models.ForeignKey(
        Recommendation,
        on_delete=models.CASCADE,
        related_name='feedbacks'
    )
    rating = models.PositiveSmallIntegerField(help_text="1 to 5 stars")
    comment = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'feedbacks'

    def __str__(self):
        return f"Feedback {self.rating} stars on {self.recommendation.id}"
