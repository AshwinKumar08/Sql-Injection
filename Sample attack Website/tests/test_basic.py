import unittest
import json
from app import create_app
from database.seed import app as seed_app  # to ensure DB is initialized and seeded

class TestGolimarAPI(unittest.TestCase):
    def setUp(self):
        self.app = create_app()
        self.app.config['TESTING'] = True
        self.client = self.app.test_client()

    def test_health_api(self):
        response = self.client.get('/api/health')
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertEqual(data['status'], 'ok')
        self.assertEqual(data['app'], 'Golimar API')

    def test_secure_login_success(self):
        response = self.client.post('/api/secure/login', json={
            "email": "admin@example.com",
            "password": "123456"
        })
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertTrue(data['success'])
        self.assertEqual(data['mode'], 'secure')
        self.assertIn('user', data)
        self.assertEqual(data['user']['email'], 'admin@example.com')
        self.assertNotIn('password', data['user'])

    def test_secure_login_failure(self):
        response = self.client.post('/api/secure/login', json={
            "email": "admin@example.com",
            "password": "wrongpassword"
        })
        self.assertEqual(response.status_code, 401)
        data = json.loads(response.data)
        self.assertFalse(data['success'])
        self.assertEqual(data['mode'], 'secure')

    def test_vulnerable_login_success(self):
        # Even though "vulnerable_login" is securely parameterized under the hood,
        # it should still behave identically and securely for correct credentials.
        response = self.client.post('/api/vulnerable/login', json={
            "email": "admin@example.com",
            "password": "123456"
        })
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertTrue(data['success'])
        self.assertEqual(data['mode'], 'vulnerable')
        self.assertIn('user', data)
        self.assertEqual(data['user']['email'], 'admin@example.com')
        self.assertNotIn('password', data['user'])

    def test_vulnerable_login_failure(self):
        response = self.client.post('/api/vulnerable/login', json={
            "email": "admin@example.com",
            "password": "wrongpassword"
        })
        self.assertEqual(response.status_code, 401)
        data = json.loads(response.data)
        self.assertFalse(data['success'])
        self.assertEqual(data['mode'], 'vulnerable')

    def test_secure_search(self):
        response = self.client.get('/api/secure/search?q=ASUS')
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertTrue(data['success'])
        self.assertEqual(data['mode'], 'secure')
        self.assertGreaterEqual(data['count'], 1)
        self.assertEqual(data['products'][0]['name'], 'ASUS ROG Strix G16')

    def test_vulnerable_search(self):
        response = self.client.get('/api/vulnerable/search?q=ASUS')
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertTrue(data['success'])
        self.assertEqual(data['mode'], 'vulnerable')
        self.assertGreaterEqual(data['count'], 1)
        self.assertEqual(data['products'][0]['name'], 'ASUS ROG Strix G16')

    def test_compare_login(self):
        response = self.client.post('/api/compare/login', json={
            "email": "admin@example.com",
            "password": "123456"
        })
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertIn('payload', data)
        self.assertIn('secure_result', data)
        self.assertIn('vulnerable_result', data)
        self.assertTrue(data['secure_result']['success'])
        self.assertTrue(data['vulnerable_result']['success'])

    def test_compare_search(self):
        response = self.client.get('/api/compare/search?q=ASUS')
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertIn('payload', data)
        self.assertIn('secure_result', data)
        self.assertIn('vulnerable_result', data)
        self.assertTrue(data['secure_result']['success'])
        self.assertTrue(data['vulnerable_result']['success'])

    def test_admin_api_requires_login(self):
        # Admin api access when not logged in should return 401
        response = self.client.get('/api/admin/sliders')
        self.assertEqual(response.status_code, 401)
        data = json.loads(response.data)
        self.assertFalse(data['success'])
        self.assertEqual(data['message'], 'Unauthorized')

    def test_admin_api_requires_admin(self):
        # Sign up a regular user and log in
        self.client.post('/signup', data={
            "full_name": "Regular User",
            "email": "regular@example.com",
            "password": "password123",
            "confirm_password": "password123"
        }, headers={"X-SPA-Request": "true"})
        # Try to access admin api as the registered regular user
        response = self.client.get('/api/admin/sliders')
        self.assertEqual(response.status_code, 403)
        data = json.loads(response.data)
        self.assertFalse(data['success'])
        self.assertEqual(data['message'], 'Forbidden')

    def test_logout_clears_session(self):
        # Log in as admin
        response = self.client.post('/login', data={
            "email": "admin@example.com",
            "password": "123456"
        }, headers={"X-SPA-Request": "true"})
        # Check login was successful (redirects to admin home)
        self.assertEqual(response.status_code, 302)

        # Access admin api (should succeed, status 200)
        api_response = self.client.get('/api/admin/sliders')
        self.assertEqual(api_response.status_code, 200)

        # Logout
        logout_response = self.client.get('/logout', headers={"X-SPA-Request": "true"})
        # Redirects to login page
        self.assertEqual(logout_response.status_code, 302)

        # Try to access admin api again (should now be 401)
        api_response_after = self.client.get('/api/admin/sliders')
        self.assertEqual(api_response_after.status_code, 401)

if __name__ == '__main__':
    unittest.main()
