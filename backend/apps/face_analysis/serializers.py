from rest_framework import serializers
from .models import FaceAnalysis


class FaceAnalysisSerializer(serializers.ModelSerializer):
    class Meta:
        model = FaceAnalysis
        fields = [
            'id', 'image', 'model_version', 'predicted_shape',
            'confidence', 'status', 'processing_ms', 'result_metadata', 'created_at'
        ]
