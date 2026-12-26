import os
import tempfile
from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
from apps.accounts.models import User
from apps.uploads.models import UploadedImage
from PIL import Image


class UploadsApiTests(TestCase):
    client: APIClient

    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            username='uploader',
            email='uploader@example.com',
            password='Password123!'
        )
        self.other_user = User.objects.create_user(
            username='intruder',
            email='intruder@example.com',
            password='Password123!'
        )

        # Create temporary dummy image file
        self.temp_file = tempfile.NamedTemporaryFile(suffix='.jpg', delete=False)
        img = Image.new('RGB', (100, 100), color='blue')
        img.save(self.temp_file, format='JPEG')
        self.temp_file.close()

        self.uploaded_image = UploadedImage.objects.create(
            user=self.user,
            storage_key=os.path.basename(self.temp_file.name),
            original_filename='test.jpg',
            file_size=1024,
            mime_type='image/jpeg',
            sha256_hash='dummyhash123'
        )

    def tearDown(self):
        if os.path.exists(self.temp_file.name):
            try:
                os.remove(self.temp_file.name)
            except OSError:
                pass

    def test_delete_image_by_owner(self):
        self.client.force_authenticate(user=self.user)
        url = f"/api/v1/images/{self.uploaded_image.id}/"
        response = self.client.delete(url)
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)

        self.uploaded_image.refresh_from_db()
        self.assertEqual(self.uploaded_image.status, 'deleted')

    def test_delete_image_by_unauthorized_user(self):
        self.client.force_authenticate(user=self.other_user)
        url = f"/api/v1/images/{self.uploaded_image.id}/"
        response = self.client.delete(url)
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_delete_image_unauthenticated(self):
        url = f"/api/v1/images/{self.uploaded_image.id}/"
        response = self.client.delete(url)
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
