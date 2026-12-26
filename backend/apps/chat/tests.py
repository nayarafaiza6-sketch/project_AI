from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
from apps.accounts.models import User
from apps.chat.models import ChatSession, ChatMessage
from apps.face_analysis.models import FaceAnalysis
from apps.hairstyles.models import Hairstyle
from apps.recommendations.models import Recommendation
from apps.uploads.models import UploadedImage


class ChatApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.sessions_url = '/api/v1/chat/sessions/'
        self.user = User.objects.create_user(
            username='chatuser',
            email='chat@example.com',
            password='Password123!'
        )

        # Clean DB before test
        Recommendation.objects.all().delete()
        FaceAnalysis.objects.all().delete()
        ChatSession.objects.all().delete()
        Hairstyle.objects.all().delete()

        # Seed hairstyle for testing summary & recommendations
        self.hairstyle = Hairstyle.objects.create(
            name="Textured Modern Crop",
            slug="textured-modern-crop",
            category="male",
            description="Modern crop cut",
            length_category="short",
            length_range="2 - 4 cm",
            maintenance_level="low",
            clipper_specs="Fade #1 to #2",
            styling_products="Matte Clay",
            face_shapes=["oval", "round"],
            is_active=True
        )

    def tearDown(self):
        Recommendation.objects.all().delete()
        FaceAnalysis.objects.all().delete()
        ChatSession.objects.all().delete()
        Hairstyle.objects.all().delete()

    def test_create_session_without_category_fails(self):
        # Mandatory style_category validation
        response = self.client.post(self.sessions_url, {'title': 'Tanpa Kategori'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(response.json()['success'])

    def test_create_session_with_invalid_category_fails(self):
        response = self.client.post(self.sessions_url, {'style_category': 'unisex'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_create_session_success(self):
        response = self.client.post(
            self.sessions_url,
            {'style_category': 'male', 'title': 'Konsultasi Pria'},
            format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        res_data = response.json()
        self.assertTrue(res_data['success'])
        session_id = res_data['data']['session']['id']
        self.assertEqual(res_data['data']['session']['style_category'], 'male')

        # Send a message to the created session
        msg_url = f"/api/v1/chat/sessions/{session_id}/messages/"
        msg_resp = self.client.post(msg_url, {'content': 'Rekomendasikan potongan rambut pendek.'}, format='json')
        self.assertEqual(msg_resp.status_code, status.HTTP_201_CREATED)
        msg_data = msg_resp.json()
        self.assertTrue(msg_data['success'])
        self.assertEqual(msg_data['data']['user_message']['role'], 'user')
        self.assertEqual(msg_data['data']['message']['role'], 'assistant')

        # Get messages history
        history_resp = self.client.get(msg_url)
        self.assertEqual(history_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(len(history_resp.json()['data']['messages']), 2)

        # Get summary for barbershop
        summary_url = f"/api/v1/chat/sessions/{session_id}/summary/"
        summary_resp = self.client.get(summary_url)
        self.assertEqual(summary_resp.status_code, status.HTTP_200_OK)
        sum_data = summary_resp.json()
        self.assertIn('barber_instructions', sum_data['data'])
        self.assertEqual(sum_data['data']['user_profile']['style_category'], 'male')

        # Delete session
        detail_url = f"/api/v1/chat/sessions/{session_id}/"
        del_resp = self.client.delete(detail_url)
        self.assertEqual(del_resp.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(ChatSession.objects.filter(id=session_id).exists())

    # (a) POST pesan chat dengan analysis_id valid -> 201 (unmocked test)
    def test_post_message_with_valid_analysis_id(self):
        # Setup dummy UploadedImage and FaceAnalysis
        img = UploadedImage.objects.create(
            storage_key="uploads/test.jpg",
            original_filename="test.jpg",
            file_size=1000,
            mime_type="image/jpeg",
            status="processed"
        )
        analysis = FaceAnalysis.objects.create(
            image=img,
            predicted_shape="Square",
            confidence=0.88,
            model_version="yolo11n-cls-benchmark-1epoch",
            status="success"
        )

        session = ChatSession.objects.create(style_category='male', title='Sesi Uji Analisis')
        msg_url = f"/api/v1/chat/sessions/{session.id}/messages/"

        payload = {
            'content': 'Halo, tolong sarankan gaya untuk bentuk wajah saya.',
            'analysis_id': str(analysis.id)
        }
        res = self.client.post(msg_url, payload, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        res_data = res.json()
        self.assertTrue(res_data['success'])
        self.assertEqual(res_data['data']['user_message']['role'], 'user')
        self.assertEqual(res_data['data']['message']['role'], 'assistant')

    # (b) GET summary dengan analisis + rekomendasi -> 200 (unmocked test)
    def test_get_summary_with_analysis_and_recommendations(self):
        img = UploadedImage.objects.create(
            storage_key="uploads/test2.jpg",
            original_filename="test2.jpg",
            file_size=1000,
            mime_type="image/jpeg",
            status="processed"
        )
        analysis = FaceAnalysis.objects.create(
            image=img,
            predicted_shape="Oval",
            confidence=0.92,
            model_version="yolo11n-cls-benchmark-1epoch",
            status="success"
        )
        Recommendation.objects.create(
            analysis=analysis,
            hairstyle=self.hairstyle,
            rank=1,
            score=0.95,
            explanation="Sangat cocok untuk wajah oval"
        )

        session = ChatSession.objects.create(style_category='male', title='Sesi Lengkap')
        # Kirim pesan dengan metadata analysis_id
        ChatMessage.objects.create(
            session=session,
            role='user',
            content='Saya mau rekomendasi rambut.',
            metadata={'analysis_id': str(analysis.id)}
        )

        summary_url = f"/api/v1/chat/sessions/{session.id}/summary/"
        res = self.client.get(summary_url)
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        res_data = res.json()
        self.assertTrue(res_data['success'])
        data = res_data['data']
        self.assertEqual(data['user_profile']['detected_face_shape'], 'Oval')
        self.assertEqual(data['user_profile']['confidence'], 0.92)
        self.assertEqual(len(data['barber_instructions']), 1)
        inst = data['barber_instructions'][0]
        self.assertEqual(inst['hairstyle_name'], self.hairstyle.name)
        self.assertEqual(inst['clipper_specs'], self.hairstyle.clipper_specs)
        self.assertEqual(inst['top_length'], self.hairstyle.length_range)
        self.assertEqual(inst['styling_product'], self.hairstyle.styling_products)

    # (c) GET summary tanpa analisis tapi ada hairstyle fallback -> 200 (unmocked test)
    def test_get_summary_without_analysis_with_fallback_hairstyle(self):
        session = ChatSession.objects.create(style_category='male', title='Sesi Tanpa Analisis')
        # Buat hairstyle kedua dengan spesifikasi null untuk menguji default "Tidak ditentukan"
        Hairstyle.objects.create(
            name="Natural Undercut",
            slug="natural-undercut",
            category="male",
            description="Undercut",
            length_category="short",
            length_range=None,
            clipper_specs=None,
            styling_products=None,
            face_shapes=["oval"],
            is_active=True
        )

        summary_url = f"/api/v1/chat/sessions/{session.id}/summary/"
        res = self.client.get(summary_url)
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        res_data = res.json()
        self.assertTrue(res_data['success'])
        data = res_data['data']
        self.assertGreaterEqual(len(data['barber_instructions']), 1)
        for inst in data['barber_instructions']:
            self.assertIn(inst['clipper_specs'], [self.hairstyle.clipper_specs, "Tidak ditentukan"])
            self.assertIn(inst['top_length'], [self.hairstyle.length_range, "Tidak ditentukan"])
            self.assertIn(inst['styling_product'], [self.hairstyle.styling_products, "Tidak ditentukan"])
