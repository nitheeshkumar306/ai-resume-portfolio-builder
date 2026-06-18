import unittest
import json
import os
import sys

# Add root folder to sys.path to allow imports from backend
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')))

from backend.app import app
from backend.database import db
from backend.models import User, Profile

class AIBuilderTestCase(unittest.TestCase):
    def setUp(self):
        # Configure app for testing
        app.config['TESTING'] = True
        app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///:memory:'
        app.config['WTF_CSRF_ENABLED'] = False
        app.config['SECRET_KEY'] = 'test-secret-key-12345'
        
        self.client = app.test_client()
        self.ctx = app.app_context()
        self.ctx.push()
        
        # Create all tables in memory
        db.create_all()
        
    def tearDown(self):
        db.session.remove()
        db.drop_all()
        self.ctx.pop()

    # --- Test Authentication APIs ---
    
    def test_user_registration_success(self):
        response = self.client.post('/api/auth/register', data=json.dumps({
            'username': 'testuser',
            'email': 'test@example.com',
            'password': 'Password123'
        }), content_type='application/json')
        
        data = json.loads(response.data.decode())
        self.assertEqual(response.status_code, 201)
        self.assertIn('Registration successful.', data['message'])
        self.assertEqual(data['user']['username'], 'testuser')
        
        # Ensure a default profile is created
        profile = Profile.query.filter_by(full_name='testuser').first()
        self.assertIsNotNone(profile)

    def test_user_registration_duplicate_username(self):
        # First register
        self.client.post('/api/auth/register', data=json.dumps({
            'username': 'testuser',
            'email': 'test@example.com',
            'password': 'Password123'
        }), content_type='application/json')
        
        # Try registering again with duplicate username
        response = self.client.post('/api/auth/register', data=json.dumps({
            'username': 'testuser',
            'email': 'another@example.com',
            'password': 'Password123'
        }), content_type='application/json')
        
        data = json.loads(response.data.decode())
        self.assertEqual(response.status_code, 400)
        self.assertIn('Username is already taken.', data['error'])

    def test_user_login_success(self):
        # Register user
        self.client.post('/api/auth/register', data=json.dumps({
            'username': 'loginuser',
            'email': 'login@example.com',
            'password': 'Password123'
        }), content_type='application/json')
        
        # Login
        response = self.client.post('/api/auth/login', data=json.dumps({
            'username': 'loginuser',
            'password': 'Password123'
        }), content_type='application/json')
        
        data = json.loads(response.data.decode())
        self.assertEqual(response.status_code, 200)
        self.assertIn('Login successful.', data['message'])
        self.assertEqual(data['user']['username'], 'loginuser')

    def test_user_login_invalid_password(self):
        # Register user
        self.client.post('/api/auth/register', data=json.dumps({
            'username': 'loginuser',
            'email': 'login@example.com',
            'password': 'Password123'
        }), content_type='application/json')
        
        # Login with wrong password
        response = self.client.post('/api/auth/login', data=json.dumps({
            'username': 'loginuser',
            'password': 'WrongPassword'
        }), content_type='application/json')
        
        data = json.loads(response.data.decode())
        self.assertEqual(response.status_code, 401)
        self.assertIn('Invalid username or password.', data['error'])

    def test_get_current_user_unauthorized(self):
        response = self.client.get('/api/auth/user')
        data = json.loads(response.data.decode())
        self.assertEqual(response.status_code, 401)
        self.assertFalse(data['authenticated'])

    # --- Test Profile APIs ---
    
    def test_get_profile_unauthorized(self):
        response = self.client.get('/api/profile')
        self.assertEqual(response.status_code, 401)

    def test_update_profile_success(self):
        # Register & Log in automatically via sessions
        self.client.post('/api/auth/register', data=json.dumps({
            'username': 'profileuser',
            'email': 'profile@example.com',
            'password': 'Password123'
        }), content_type='application/json')
        
        # Put updated profile details
        update_data = {
            'full_name': 'Nitheesh Kumar',
            'phone_number': '1234567890',
            'career_objective': 'To lead development teams.',
            'skills': ['Python', 'Flask', 'AI'],
            'education': [{'school': 'Harvard', 'degree': 'MS', 'field': 'CS', 'timeline': '2024-2026', 'grade': 'A'}],
            'projects': [{'title': 'AI Bot', 'tech_stack': 'Python', 'role': 'Solo Developer', 'link': '', 'description': 'chatbot'}],
            'certifications': [{'name': 'AWS Certified', 'issuer': 'Amazon', 'date': '2025', 'link': ''}],
            'work_experience': []
        }
        
        response = self.client.put('/api/profile', data=json.dumps(update_data), content_type='application/json')
        data = json.loads(response.data.decode())
        
        self.assertEqual(response.status_code, 200)
        self.assertEqual(data['profile']['full_name'], 'Nitheesh Kumar')
        self.assertEqual(data['profile']['skills'], ['Python', 'Flask', 'AI'])
        self.assertEqual(len(data['profile']['education']), 1)
        self.assertEqual(data['profile']['education'][0]['school'], 'Harvard')

if __name__ == '__main__':
    unittest.main()
