from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
from apps.face_analysis.models import FaceAnalysis
from apps.hairstyles.models import Hairstyle
from apps.recommendations.models import Recommendation, Feedback
from apps.uploads.models import UploadedImage


class RecommendationsApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()

        self.uploaded_image = UploadedImage.objects.create(
            storage_key="dummy.jpg",
            original_filename="dummy.jpg",
            file_size=1000,
            mime_type="image/jpeg",
            sha256_hash="hashabc123"
        )
        self.analysis = FaceAnalysis.objects.create(
            image=self.uploaded_image,
            predicted_shape="oval",
            confidence=0.92,
            model_version="yolo26n-v1",
            processing_ms=250
        )
        self.hairstyle = Hairstyle.objects.create(
            name="Textured Crop",
            slug="textured-crop",
            category="male",
            description="Potongan bertekstur",
            face_shapes=["oval"],
            length_category="short",
            maintenance_level="low",
            is_active=True
        )
        self.recommendation = Recommendation.objects.create(
            analysis=self.analysis,
            hairstyle=self.hairstyle,
            rank=1,
            score=0.95,
            explanation="Cocok untuk wajah oval"
        )

    def test_post_feedback_success(self):
        url = f"/api/v1/recommendations/{self.recommendation.id}/feedback/"
        payload = {
            'rating': 5,
            'comment': 'Sangat pas dan membantu!'
        }
        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        data = response.json()
        self.assertTrue(data['success'])
        self.assertEqual(data['data']['rating'], 5)
        self.assertEqual(Feedback.objects.filter(recommendation=self.recommendation).count(), 1)

    def test_post_feedback_invalid_rating(self):
        url = f"/api/v1/recommendations/{self.recommendation.id}/feedback/"
        payload = {
            'rating': 10,
            'comment': 'Terlalu tinggi'
        }
        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        data = response.json()
        self.assertFalse(data['success'])

    def test_post_feedback_not_found_recommendation(self):
        import uuid
        fake_id = uuid.uuid4()
        url = f"/api/v1/recommendations/{fake_id}/feedback/"
        response = self.client.post(url, {'rating': 4}, format='json')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
