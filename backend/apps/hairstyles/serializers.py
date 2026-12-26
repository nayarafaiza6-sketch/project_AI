from rest_framework import serializers
from .models import Hairstyle


class HairstyleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Hairstyle
        fields = [
            'id', 'name', 'slug', 'category', 'subtitle', 'description',
            'length_range', 'length_category', 'maintenance_level',
            'face_shapes', 'clipper_specs', 'styling_products',
            'suitability_reason', 'image_url', 'gallery_angles',
            'rating', 'is_active', 'created_at', 'updated_at'
        ]
