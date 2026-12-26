from rest_framework import serializers
from .models import Recommendation, Feedback
from apps.hairstyles.serializers import HairstyleSerializer


class RecommendationSerializer(serializers.ModelSerializer):
    hairstyle = HairstyleSerializer(read_only=True)

    class Meta:
        model = Recommendation
        fields = ['id', 'analysis', 'hairstyle', 'rank', 'score', 'explanation', 'created_at']
        read_only_fields = ['id', 'created_at']


class FeedbackSerializer(serializers.ModelSerializer):
    class Meta:
        model = Feedback
        fields = ['id', 'user', 'recommendation', 'rating', 'comment', 'created_at']
        read_only_fields = ['id', 'user', 'recommendation', 'created_at']

    def validate_rating(self, value):
        if not (1 <= value <= 5):
            raise serializers.ValidationError("Rating harus berupa bilangan bulat antara 1 sampai 5.")
        return value
