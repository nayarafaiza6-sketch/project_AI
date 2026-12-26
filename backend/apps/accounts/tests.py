from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
from apps.accounts.models import User


class AccountsApiTests(TestCase):
    client: APIClient

    def setUp(self):
        self.client = APIClient()
        self.register_url = '/api/v1/auth/register/'
        self.login_url = '/api/v1/auth/login/'
        self.logout_url = '/api/v1/auth/logout/'
        self.me_url = '/api/v1/auth/me/'
        self.preferences_url = '/api/v1/auth/preferences/'

        self.user_data = {
            'username': 'john_doe',
            'email': 'john@example.com',
            'password': 'SecurePassword123!'
        }

    def test_register_success(self):
        response = self.client.post(self.register_url, self.user_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        data = response.json()
        self.assertTrue(data['success'])
        self.assertIn('user', data['data'])
        self.assertEqual(data['data']['user']['username'], 'john_doe')
        self.assertTrue(User.objects.filter(username='john_doe').exists())

    def test_register_duplicate_username(self):
        self.client.post(self.register_url, self.user_data, format='json')
        duplicate_data = self.user_data.copy()
        duplicate_data['email'] = 'other@example.com'
        response = self.client.post(self.register_url, duplicate_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        data = response.json()
        self.assertFalse(data['success'])

    def test_register_weak_password(self):
        weak_data = self.user_data.copy()
        weak_data['password'] = 'short'
        response = self.client.post(self.register_url, weak_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        data = response.json()
        self.assertFalse(data['success'])

    def test_login_success_and_logout(self):
        self.client.post(self.register_url, self.user_data, format='json')

        login_payload = {
            'username': 'john_doe',
            'password': 'SecurePassword123!'
        }
        response = self.client.post(self.login_url, login_payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        self.assertTrue(data['success'])

        me_resp = self.client.get(self.me_url)
        self.assertEqual(me_resp.status_code, status.HTTP_200_OK)
        me_data = me_resp.json()
        self.assertEqual(me_data['data']['user']['username'], 'john_doe')

        logout_resp = self.client.post(self.logout_url)
        self.assertEqual(logout_resp.status_code, status.HTTP_200_OK)

    def test_login_invalid_credentials(self):
        response = self.client.post(self.login_url, {'username': 'nobody', 'password': 'wrong'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        data = response.json()
        self.assertFalse(data['success'])

    def test_preferences_unauthenticated(self):
        response = self.client.get(self.preferences_url)
        self.assertIn(response.status_code, [status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN])

    def test_preferences_authenticated_update(self):
        user = User.objects.create_user(
            username='jane_doe',
            email='jane@example.com',
            password='SecurePassword123!'
        )
        self.client.force_authenticate(user=user)

        get_resp = self.client.get(self.preferences_url)
        self.assertEqual(get_resp.status_code, status.HTTP_200_OK)

        update_payload = {
            'preferred_length': 'medium',
            'maintenance_preference': 'low',
            'preferred_style_tags': ['modern', 'casual']
        }
        put_resp = self.client.put(self.preferences_url, update_payload, format='json')
        self.assertEqual(put_resp.status_code, status.HTTP_200_OK)
        put_data = put_resp.json()
        self.assertEqual(put_data['data']['preferences']['preferred_length'], 'medium')
        self.assertEqual(put_data['data']['preferences']['maintenance_preference'], 'low')
        self.assertEqual(put_data['data']['preferences']['preferred_style_tags'], ['modern', 'casual'])
