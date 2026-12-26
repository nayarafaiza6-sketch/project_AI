import io
import os
import sys
import uuid
from pathlib import Path
from unittest.mock import patch

# Bootstrap Django environment so tests can run in unittest, pytest, VS Code, or manage.py
_BACKEND_DIR = Path(__file__).resolve().parent.parent.parent
if str(_BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(_BACKEND_DIR))
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings.development")

import django
from django.conf import settings
if not settings.configured:
    django.setup()

from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
from PIL import Image
from django.core.files.uploadedfile import SimpleUploadedFile
from apps.face_analysis.models import FaceAnalysis
from apps.hairstyles.models import Hairstyle
from apps.recommendations.models import Recommendation


class FaceAnalysisApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.analysis_url = '/api/v1/analyses/'

        # Clean existing test data
        FaceAnalysis.objects.all().delete()
        Hairstyle.objects.all().delete()

        # Seed catalog hairstyles for recommendation engine
        self.pompadour = Hairstyle.objects.create(
            name="Classic Pompadour",
            slug="classic-pompadour",
            category="male",
            description="Classic pompadour cut",
            face_shapes=["oval", "round"],
            length_category="medium",
            maintenance_level="high",
            suitability_reason="Menambah volume atas kepala",
            is_active=True
        )
        self.side_part = Hairstyle.objects.create(
            name="Executive Side Part",
            slug="executive-side-part",
            category="male",
            description="Rapi formal",
            face_shapes=["oval", "square"],
            length_category="short",
            maintenance_level="medium",
            suitability_reason="Menyeimbangkan garis wajah",
            is_active=True
        )

    def tearDown(self):
        FaceAnalysis.objects.all().delete()
        Hairstyle.objects.all().delete()

    def _generate_test_image(self, size=(200, 200), color='blue', format='JPEG'):
        file = io.BytesIO()
        image = Image.new('RGB', size, color=color)
        image.save(file, format=format)
        file.seek(0)
        file.name = f"test_selfie.{format.lower()}"
        return file

    # 1. Missing image
    def test_analysis_missing_image(self):
        response = self.client.post(self.analysis_url, {}, format='multipart')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        res_data = response.json()
        self.assertFalse(res_data['success'])
        self.assertIn('image', str(res_data['errors']))

    # 2. Unsupported format (e.g. GIF / BMP / TXT)
    def test_analysis_unsupported_format(self):
        file = SimpleUploadedFile("document.txt", b"FAKE TEXT DATA", content_type="text/plain")
        response = self.client.post(self.analysis_url, {'image': file}, format='multipart')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        res_data = response.json()
        self.assertFalse(res_data['success'])
        self.assertIn('Format file foto tidak didukung', res_data['message'])

    # 3. Oversized file (> 5 MB)
    def test_analysis_oversized_file(self):
        # Create an in-memory file larger than 5MB
        oversized_data = b"0" * (5 * 1024 * 1024 + 1024)
        file = SimpleUploadedFile("large.jpg", oversized_data, content_type="image/jpeg")
        response = self.client.post(self.analysis_url, {'image': file}, format='multipart')
        self.assertEqual(response.status_code, status.HTTP_413_REQUEST_ENTITY_TOO_LARGE)
        self.assertFalse(response.json()['success'])

    # 4. Corrupted image
    def test_analysis_corrupted_image(self):
        corrupt_bytes = b"\xFF\xD8\xFF\xE0" + b"Corrupted bytes that cannot be decoded as image"
        file = SimpleUploadedFile("corrupt.jpg", corrupt_bytes, content_type="image/jpeg")
        response = self.client.post(self.analysis_url, {'image': file}, format='multipart')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        res_data = response.json()
        self.assertFalse(res_data['success'])
        self.assertIn('rusak', res_data['message'].lower())

    # 5. No face detected
    @patch('apps.face_analysis.views.FaceDetector')
    def test_analysis_no_face_detected(self, mock_detector_cls):
        mock_instance = mock_detector_cls.return_value
        mock_instance.is_available.return_value = True
        mock_instance.model_name = 'yolov8n-face.pt'
        mock_instance.detect.return_value = {
            'found': False,
            'box': None,
            'confidence': 0.0,
            'faces_count': 0,
            'reason': 'Tidak ada wajah terdeteksi pada gambar'
        }

        img_file = self._generate_test_image()
        response = self.client.post(self.analysis_url, {'image': img_file}, format='multipart')

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        res_data = response.json()
        self.assertFalse(res_data['success'])
        # Rejection message produced naturally (contains clear guidance)
        self.assertTrue(len(res_data['message']) > 15)
        self.assertIn('wajah', res_data['message'].lower())

        # Verify database recorded status='no_face'
        analysis = FaceAnalysis.objects.latest('created_at')
        self.assertEqual(analysis.status, 'no_face')
        self.assertIsNone(analysis.predicted_shape)

    # 6. Detector model unavailable
    @patch('apps.face_analysis.views.FaceDetector')
    def test_analysis_detector_model_unavailable(self, mock_detector_cls):
        mock_instance = mock_detector_cls.return_value
        mock_instance.is_available.return_value = False
        mock_instance.model_name = 'yolov8n-face.pt'
        mock_instance.detect.return_value = {
            'found': False,
            'reason': 'Model face detector belum tersedia di weights/',
            'box': None,
            'confidence': 0.0,
            'faces_count': 0
        }

        img_file = self._generate_test_image()
        response = self.client.post(self.analysis_url, {'image': img_file}, format='multipart')

        self.assertEqual(response.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)
        self.assertFalse(response.json()['success'])

        analysis = FaceAnalysis.objects.latest('created_at')
        self.assertEqual(analysis.status, 'failed')

    # 7. Classifier model unavailable / error
    @patch('apps.face_analysis.views.FaceShapeClassifier')
    @patch('apps.face_analysis.views.FaceDetector')
    def test_analysis_classifier_model_unavailable(self, mock_detector_cls, mock_classifier_cls):
        mock_det = mock_detector_cls.return_value
        mock_det.is_available.return_value = True
        mock_det.model_name = 'yolov8n-face.pt'
        mock_det.detect.return_value = {
            'found': True,
            'box': [10, 10, 150, 150],
            'confidence': 0.95,
            'faces_count': 1,
            'reason': 'Wajah berhasil terdeteksi.'
        }

        mock_cls = mock_classifier_cls.return_value
        mock_cls.model_version = 'yolo11n-cls-v1'
        mock_cls.is_benchmark = False
        mock_cls.predict.return_value = {
            'status': 'error',
            'predicted_shape': None,
            'confidence': 0.0,
            'model_version': 'yolo11n-cls-v1',
            'is_benchmark': False,
            'all_probabilities': {},
            'error': 'Model weights best.pt tidak ditemukan'
        }

        img_file = self._generate_test_image()
        response = self.client.post(self.analysis_url, {'image': img_file}, format='multipart')

        self.assertEqual(response.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)
        self.assertFalse(response.json()['success'])

        analysis = FaceAnalysis.objects.latest('created_at')
        self.assertEqual(analysis.status, 'failed')

    # 8. Successful prediction, storage, and recommendations
    @patch('apps.face_analysis.views.FaceShapeClassifier')
    @patch('apps.face_analysis.views.FaceDetector')
    def test_analysis_successful_prediction_flow(self, mock_detector_cls, mock_classifier_cls):
        mock_det = mock_detector_cls.return_value
        mock_det.is_available.return_value = True
        mock_det.model_name = 'yolov8n-face.pt'
        mock_det.detect.return_value = {
            'found': True,
            'box': [15, 20, 180, 190],
            'confidence': 0.945,
            'faces_count': 1,
            'reason': 'Wajah berhasil terdeteksi.'
        }

        mock_cls = mock_classifier_cls.return_value
        mock_cls.model_version = 'yolo11n-cls-v1'
        mock_cls.predict.return_value = {
            'status': 'success',
            'predicted_shape': 'Oval',
            'confidence': 0.8875,
            'model_version': 'yolo11n-cls-v1',
            'all_probabilities': {
                'Oval': 0.8875,
                'Round': 0.0512,
                'Heart': 0.0321,
                'Square': 0.0192,
                'Oblong': 0.0100
            }
        }

        img_file = self._generate_test_image()
        response = self.client.post(
            self.analysis_url,
            {'image': img_file, 'style_category': 'male'},
            format='multipart'
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        res_data = response.json()
        self.assertTrue(res_data['success'])
        data = res_data['data']

        self.assertEqual(data['status'], 'success')
        self.assertEqual(data['predicted_shape'], 'Oval')
        self.assertEqual(data['confidence'], 0.8875)
        self.assertIn('recommendations', data)
        self.assertGreater(len(data['recommendations']), 0)

        # Verify DB persistence
        analysis_id = data['analysis_id']
        analysis = FaceAnalysis.objects.get(id=analysis_id)
        self.assertEqual(analysis.predicted_shape, 'Oval')
        self.assertIsNotNone(analysis.confidence)
        self.assertEqual(float(analysis.confidence), 0.8875)
        self.assertEqual(analysis.status, 'success')
        self.assertEqual(analysis.model_version, 'yolo11n-cls-v1')
        self.assertIsNotNone(analysis.result_metadata)
        assert analysis.result_metadata is not None
        self.assertIn('face_box', analysis.result_metadata)
        self.assertEqual(analysis.result_metadata['face_box'], [15, 20, 180, 190])

        # Verify associated recommendations in DB
        recs_count = Recommendation.objects.filter(analysis=analysis).count()
        self.assertEqual(recs_count, len(data['recommendations']))

    # 9. GET analysis result by ID
    @patch('apps.face_analysis.views.FaceShapeClassifier')
    @patch('apps.face_analysis.views.FaceDetector')
    def test_get_analysis_by_id_success(self, mock_detector_cls, mock_classifier_cls):
        mock_det = mock_detector_cls.return_value
        mock_det.is_available.return_value = True
        mock_det.model_name = 'yolov8n-face.pt'
        mock_det.detect.return_value = {
            'found': True,
            'box': [10, 10, 100, 100],
            'confidence': 0.95,
            'faces_count': 1,
            'reason': 'Wajah berhasil terdeteksi.'
        }

        mock_cls = mock_classifier_cls.return_value
        mock_cls.model_version = 'yolo11n-cls-v1'
        mock_cls.predict.return_value = {
            'status': 'success',
            'predicted_shape': 'Square',
            'confidence': 0.82,
            'model_version': 'yolo11n-cls-v1',
            'all_probabilities': {'Square': 0.82, 'Round': 0.18}
        }

        img_file = self._generate_test_image()
        post_resp = self.client.post(self.analysis_url, {'image': img_file}, format='multipart')
        analysis_id = post_resp.json()['data']['analysis_id']

        # GET
        get_resp = self.client.get(f"{self.analysis_url}{analysis_id}/")
        self.assertEqual(get_resp.status_code, status.HTTP_200_OK)
        get_data = get_resp.json()
        self.assertTrue(get_data['success'])
        self.assertEqual(get_data['data']['analysis_id'], analysis_id)
        self.assertEqual(get_data['data']['predicted_shape'], 'Square')
        self.assertEqual(get_data['data']['confidence'], 0.82)

    # 10. GET non-existent analysis
    def test_get_analysis_not_found(self):
        fake_id = uuid.uuid4()
        response = self.client.get(f"{self.analysis_url}{fake_id}/")
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertFalse(response.json()['success'])

    # 11. Unmocked FaceDetector detection on face and non-face images
    def test_unmocked_face_detector_behavior(self):
        from ai.face_detector import FaceDetector
        detector = FaceDetector()
        self.assertTrue(detector.is_available(), "FaceDetector should be available via OpenCV Haar or YOLO")

        # 11a: Non-face image (solid black image) should report found=False
        non_face_img = Image.new('RGB', (200, 200), color='black')
        res_non_face = detector.detect(non_face_img)
        self.assertFalse(res_non_face['found'])
        self.assertEqual(res_non_face['faces_count'], 0)

        # 11b: Real face sample fixture should detect face
        fixture_path = Path(__file__).resolve().parent / "fixtures" / "sample_face.jpg"
        self.assertTrue(fixture_path.exists(), f"Sample face fixture not found at {fixture_path}")

        with Image.open(fixture_path) as real_img:
            res_face = detector.detect(real_img)
            self.assertTrue(res_face['found'], f"Detector ({res_face.get('detector_backend')}) failed to detect face in sample fixture: {res_face.get('reason')}")
            self.assertGreaterEqual(res_face['faces_count'], 1)
            self.assertEqual(len(res_face['box']), 4)
            self.assertIn(res_face['detector_backend'], ['yolo', 'opencv_haar'])

    # 12. Unmocked end-to-end pipeline test with sample face fixture
    def test_unmocked_analysis_pipeline_with_real_sample(self):
        from ai.classifier import FaceShapeClassifier
        classifier = FaceShapeClassifier()

        fixture_path = Path(__file__).resolve().parent / "fixtures" / "sample_face.jpg"
        self.assertTrue(fixture_path.exists())

        with open(fixture_path, 'rb') as f:
            response = self.client.post(
                self.analysis_url,
                {'image': f, 'style_category': 'male'},
                format='multipart'
            )

        if classifier.is_available():
            # If classifier weights are found (e.g. benchmark_1epoch), should succeed 201
            self.assertEqual(response.status_code, status.HTTP_201_CREATED)
            res_data = response.json()
            self.assertTrue(res_data['success'])
            data = res_data['data']
            self.assertIn(data['predicted_shape'].lower(), ['heart', 'oblong', 'oval', 'round', 'square'])
            self.assertGreaterEqual(data['confidence'], 0.0)
            self.assertIn('detector_backend', data)
            self.assertIn(data['detector_backend'], ['yolo', 'opencv_haar'])
            self.assertIn('recommendations', data)
        else:
            # If weights are missing, should return 503 Service Unavailable explicitly
            self.assertEqual(response.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)
            self.assertFalse(response.json()['success'])

    # 13. Rejection of synthetic non-face images (cat, car, scenery, food)
    @patch('apps.face_analysis.views.FaceShapeClassifier')
    def test_rejection_of_non_face_objects_never_calls_classifier(self, mock_classifier_cls):
        """
        Verify non-face images (cat, car, landscape, food) are rejected by detector
        and NEVER forwarded to FaceShapeClassifier.
        """
        # Create non-face image (e.g. geometric noise / solid background)
        non_face_img = Image.new('RGB', (250, 250), color=(34, 139, 34)) # forest green scenery
        import io
        buf = io.BytesIO()
        non_face_img.save(buf, format='JPEG')
        buf.seek(0)
        uploaded = SimpleUploadedFile("scenery.jpg", buf.read(), content_type="image/jpeg")

        response = self.client.post(self.analysis_url, {'image': uploaded}, format='multipart')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        res_data = response.json()
        self.assertFalse(res_data['success'])
        # Natural response from LLM / fallback
        self.assertIn('wajah', res_data['message'].lower())

        # CRITICAL: Classifier must NOT be instantiated or called
        mock_classifier_cls.assert_not_called()

    # 14. Rejection of multiple dominant faces
    @patch('apps.face_analysis.views.FaceDetector')
    @patch('apps.face_analysis.views.FaceShapeClassifier')
    def test_rejection_multiple_dominant_faces(self, mock_classifier_cls, mock_detector_cls):
        mock_instance = mock_detector_cls.return_value
        mock_instance.is_available.return_value = True
        mock_instance.model_name = 'yolov8n-face.pt'
        mock_instance.detect.return_value = {
            'found': False,
            'reason': 'Terdeteksi lebih dari satu wajah yang sama-sama dominan pada foto.',
            'rejection_code': 'multiple_faces',
            'box': [50, 50, 150, 150],
            'confidence': 0.90,
            'faces_count': 2,
            'detector_backend': 'opencv_haar'
        }

        img_file = self._generate_test_image()
        response = self.client.post(self.analysis_url, {'image': img_file}, format='multipart')

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        res_data = response.json()
        self.assertFalse(res_data['success'])
        msg_lower = res_data['message'].lower()
        self.assertTrue(
            'beberapa wajah' in msg_lower or 'lebih dari satu wajah' in msg_lower or 'satu orang' in msg_lower,
            f"Expected multiple faces rejection keywords in message: {res_data['message']}"
        )

        # Classifier must not be called
        mock_classifier_cls.assert_not_called()

        # Database record status='multiple_faces'
        analysis = FaceAnalysis.objects.latest('created_at')
        self.assertEqual(analysis.status, 'multiple_faces')

    # 15. LLM offline fallback generates natural rejection message
    @patch('ai.llm_client.requests.post')
    def test_llm_client_fallback_when_ollama_offline(self, mock_post):
        mock_post.side_effect = Exception("Ollama connection refused (offline)")
        from ai.llm_client import OllamaClient
        llm = OllamaClient()

        msg_no_face = llm.generate_rejection_response('no_face')
        self.assertIn("bukan gambar wajah manusia", msg_no_face)

        msg_multi = llm.generate_rejection_response('multiple_faces')
        self.assertIn("beberapa wajah", msg_multi)

        msg_low = llm.generate_rejection_response('low_confidence')
        self.assertIn("belum dapat terdeteksi dengan jelas", msg_low)
