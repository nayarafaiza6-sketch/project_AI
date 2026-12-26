import os
import sys
from pathlib import Path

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
from apps.hairstyles.models import Hairstyle


class HairstylesApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.list_url = '/api/v1/styles/'

        # Clean any existing hairstyles to avoid unique slug collisions
        Hairstyle.objects.all().delete()

        self.h1 = Hairstyle.objects.create(
            name="Textured Crop",
            slug="textured-crop",
            category="male",
            description="Potongan modern pria dengan tekstur atas",
            face_shapes=["oval", "round"],
            length_category="short",
            maintenance_level="low",
            rating=4.9,
            is_active=True
        )
        self.h2 = Hairstyle.objects.create(
            name="Wolf Cut",
            slug="wolf-cut",
            category="female",
            description="Potongan layer dinamis wanita",
            face_shapes=["oval", "heart"],
            length_category="medium",
            maintenance_level="high",
            rating=4.8,
            is_active=True
        )
        self.h3 = Hairstyle.objects.create(
            name="Buzz Cut",
            slug="buzz-cut",
            category="male",
            description="Potongan sangat pendek militer",
            face_shapes=["square", "oval"],
            length_category="short",
            maintenance_level="low",
            rating=4.7,
            is_active=True
        )
        self.h_inactive = Hairstyle.objects.create(
            name="Draft Hairstyle",
            slug="draft-hairstyle",
            category="male",
            description="Gaya rambut belum rilis",
            face_shapes=["oval"],
            length_category="short",
            maintenance_level="low",
            rating=4.0,
            is_active=False
        )

    def tearDown(self):
        Hairstyle.objects.all().delete()

    # 1. List active hairstyles
    def test_list_hairstyles(self):
        response = self.client.get(self.list_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        self.assertTrue(data['success'])
        # Only active hairstyles should be listed (3 out of 4)
        hairstyles = data['data']['hairstyles']
        self.assertEqual(len(hairstyles), 3)
        self.assertIn('pagination', data['data'])
        self.assertEqual(data['data']['pagination']['total_items'], 3)

    # 2. Filter by category
    def test_filter_hairstyles_by_category(self):
        response = self.client.get(f"{self.list_url}?category=male")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        hairstyles = data['data']['hairstyles']
        self.assertEqual(len(hairstyles), 2)
        slugs = [h['slug'] for h in hairstyles]
        self.assertIn('textured-crop', slugs)
        self.assertIn('buzz-cut', slugs)
        self.assertNotIn('wolf-cut', slugs)

    # 3. Filter by face shape
    def test_filter_hairstyles_by_face_shape(self):
        response = self.client.get(f"{self.list_url}?face_shape=heart")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        hairstyles = data['data']['hairstyles']
        self.assertEqual(len(hairstyles), 1)
        self.assertEqual(hairstyles[0]['slug'], 'wolf-cut')

    # 4. Filter by length category
    def test_filter_hairstyles_by_length(self):
        response = self.client.get(f"{self.list_url}?length=short")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        hairstyles = data['data']['hairstyles']
        self.assertEqual(len(hairstyles), 2)
        slugs = [h['slug'] for h in hairstyles]
        self.assertIn('textured-crop', slugs)
        self.assertIn('buzz-cut', slugs)

    # 5. Filter by maintenance level
    def test_filter_hairstyles_by_maintenance(self):
        response = self.client.get(f"{self.list_url}?maintenance=high")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        hairstyles = data['data']['hairstyles']
        self.assertEqual(len(hairstyles), 1)
        self.assertEqual(hairstyles[0]['slug'], 'wolf-cut')

    # 6. Search query
    def test_search_hairstyles(self):
        response = self.client.get(f"{self.list_url}?search=militer")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        hairstyles = data['data']['hairstyles']
        self.assertEqual(len(hairstyles), 1)
        self.assertEqual(hairstyles[0]['slug'], 'buzz-cut')

    # 7. Pagination
    def test_pagination(self):
        response = self.client.get(f"{self.list_url}?limit=2&page=1")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        hairstyles = data['data']['hairstyles']
        self.assertEqual(len(hairstyles), 2)
        pagination = data['data']['pagination']
        self.assertEqual(pagination['limit'], 2)
        self.assertEqual(pagination['current_page'], 1)
        self.assertEqual(pagination['total_pages'], 2)
        self.assertEqual(pagination['total_items'], 3)

    # 8. Inactive hairstyles hidden
    def test_inactive_hairstyles_hidden(self):
        # List should not contain draft-hairstyle
        response = self.client.get(self.list_url)
        data = response.json()
        slugs = [h['slug'] for h in data['data']['hairstyles']]
        self.assertNotIn('draft-hairstyle', slugs)

        # Detail of inactive should return 404
        detail_resp = self.client.get(f"{self.list_url}draft-hairstyle/")
        self.assertEqual(detail_resp.status_code, status.HTTP_404_NOT_FOUND)

    # 9. Detail hairstyle success
    def test_detail_hairstyle_success(self):
        response = self.client.get(f"{self.list_url}textured-crop/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        self.assertTrue(data['success'])
        self.assertEqual(data['data']['name'], 'Textured Crop')
        self.assertEqual(data['data']['category'], 'male')

    # 10. Detail hairstyle not found
    def test_detail_hairstyle_not_found(self):
        response = self.client.get(f"{self.list_url}non-existent-slug/")
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        data = response.json()
        self.assertFalse(data['success'])

    # 11. Fallback recommendation when face shape is not matched
    def test_recommender_fallback_flag(self):
        from ai.recommender import HairstyleRecommender
        engine = HairstyleRecommender()
        # Query with face shape that has no specific match in seeded male hairstyles
        # (textured-crop has oval, round; buzz-cut has square, oval. Oblong has no match)
        results = engine.recommend(style_category="male", predicted_shape="oblong", top_n=5)
        self.assertGreater(len(results), 0)
        for item in results:
            self.assertTrue(item.get('is_fallback', False))
            self.assertIn("Rekomendasi umum", item.get('explanation', ''))
