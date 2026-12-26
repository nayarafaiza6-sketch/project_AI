import uuid
from django.db import models


class Hairstyle(models.Model):
    """
    Hairstyle catalog entity per ERD.md & PRD.md.
    """
    CATEGORY_CHOICES = (
        ('male', 'Male'),
        ('female', 'Female'),
    )

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False, db_column='id')
    name = models.CharField(max_length=120, unique=True, db_column='nama')
    slug = models.SlugField(max_length=100, unique=True, db_index=True)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, db_index=True, db_column='kategori')
    subtitle = models.CharField(max_length=150, blank=True, null=True)
    description = models.TextField(blank=True, null=True, db_column='deskripsi')
    length_range = models.CharField(max_length=50, blank=True, null=True)
    length_category = models.CharField(max_length=50, db_column='panjang')
    maintenance_level = models.CharField(max_length=50, db_column='perawatan')
    face_shapes = models.JSONField(default=list, help_text="Cocok untuk bentuk wajah apa saja")
    clipper_specs = models.TextField(blank=True, null=True)
    styling_products = models.TextField(blank=True, null=True)
    suitability_reason = models.TextField(blank=True, null=True)
    image_url = models.CharField(max_length=500, db_column='lokasi_gambar')
    gallery_angles = models.JSONField(default=list, blank=True)
    rating = models.DecimalField(max_digits=3, decimal_places=2, default=4.8)
    is_active = models.BooleanField(default=True, db_index=True, db_column='aktif')
    created_at = models.DateTimeField(auto_now_add=True, db_column='dibuat_pada')
    updated_at = models.DateTimeField(auto_now=True, db_column='diubah_pada')

    class Meta:
        db_table = 'model_rambut'
        indexes = [
            models.Index(fields=['category', 'is_active']),
        ]

    def __str__(self):
        return f"{self.name} ({self.category})"
