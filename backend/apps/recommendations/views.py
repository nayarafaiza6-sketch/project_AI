from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from .models import Recommendation, Feedback
from .serializers import FeedbackSerializer
from config.responses import api_success_response, api_error_response


class RecommendationFeedbackView(APIView):
    """
    POST /api/v1/recommendations/<pk>/feedback/
    Allow guests or authenticated users to submit rating & feedback for a recommendation.
    """
    def post(self, request, pk):
        try:
            recommendation = Recommendation.objects.get(pk=pk)
        except Recommendation.DoesNotExist:
            return api_error_response(
                message="Rekomendasi tidak ditemukan",
                status_code=status.HTTP_404_NOT_FOUND,
                code="NOT_FOUND"
            )

        serializer = FeedbackSerializer(data=request.data)
        if not serializer.is_valid():
            return api_error_response(
                message="Data feedback tidak valid",
                errors=serializer.errors,
                status_code=status.HTTP_400_BAD_REQUEST,
                code="VALIDATION_ERROR"
            )

        user = request.user if request.user.is_authenticated else None
        feedback = serializer.save(
            recommendation=recommendation,
            user=user
        )

        return api_success_response(
            data=FeedbackSerializer(feedback).data,
            message="Feedback berhasil dikirimkan",
            status_code=status.HTTP_201_CREATED
        )
