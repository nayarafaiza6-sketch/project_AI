from rest_framework import serializers
from .models import UploadedImage


class UploadedImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = UploadedImage
        fields = [
            'id', 'user', 'storage_key', 'original_filename',
            'mime_type', 'file_size', 'status', 'created_at'
        ]
        read_only_fields = ['id', 'status', 'created_at']
