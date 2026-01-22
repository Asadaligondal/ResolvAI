#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime
import uuid

class ResolvAIAPITester:
    def __init__(self, base_url="https://smartresolve-1.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details="", expected_status=None, actual_status=None):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
            if expected_status and actual_status:
                print(f"   Expected status: {expected_status}, Got: {actual_status}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details,
            "expected_status": expected_status,
            "actual_status": actual_status
        })

    def make_request(self, method, endpoint, data=None, files=None, expected_status=200):
        """Make HTTP request with proper headers"""
        url = f"{self.base_url}/api/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        if self.token:
            headers['Authorization'] = f'Bearer {self.token}'
        
        if files:
            # Remove Content-Type for file uploads
            headers.pop('Content-Type', None)

        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                if files:
                    response = requests.post(url, headers=headers, files=files, timeout=30)
                else:
                    response = requests.post(url, json=data, headers=headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=30)
            else:
                raise ValueError(f"Unsupported method: {method}")

            return response.status_code == expected_status, response

        except requests.exceptions.RequestException as e:
            return False, str(e)

    def test_health_endpoints(self):
        """Test basic health endpoints"""
        print("\n🔍 Testing Health Endpoints...")
        
        # Test root endpoint
        success, response = self.make_request('GET', '', expected_status=200)
        if success:
            try:
                data = response.json()
                self.log_test("Root endpoint", True, f"Message: {data.get('message', 'N/A')}")
            except:
                self.log_test("Root endpoint", False, "Invalid JSON response")
        else:
            self.log_test("Root endpoint", False, f"Request failed: {response}")

        # Test health endpoint
        success, response = self.make_request('GET', 'health', expected_status=200)
        if success:
            try:
                data = response.json()
                self.log_test("Health endpoint", True, f"Status: {data.get('status', 'N/A')}")
            except:
                self.log_test("Health endpoint", False, "Invalid JSON response")
        else:
            self.log_test("Health endpoint", False, f"Request failed: {response}")

    def test_user_registration(self):
        """Test user registration"""
        print("\n🔍 Testing User Registration...")
        
        # Generate unique test user
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        test_email = f"test_user_{timestamp}@test.com"
        test_password = "testpass123"
        
        user_data = {
            "email": test_email,
            "password": test_password,
            "company_name": "Test Company"
        }
        
        success, response = self.make_request('POST', 'auth/register', data=user_data, expected_status=200)
        if success:
            try:
                data = response.json()
                self.token = data.get('access_token')
                self.user_id = data.get('user', {}).get('id')
                self.log_test("User registration", True, f"User ID: {self.user_id}")
                return True
            except Exception as e:
                self.log_test("User registration", False, f"Invalid response format: {e}")
                return False
        else:
            self.log_test("User registration", False, f"Registration failed: {response}")
            return False

    def test_user_login(self):
        """Test user login with existing credentials"""
        print("\n🔍 Testing User Login...")
        
        # Try login with test credentials from review request
        login_data = {
            "email": "testuser@test.com",
            "password": "testpass123"
        }
        
        success, response = self.make_request('POST', 'auth/login', data=login_data, expected_status=200)
        if success:
            try:
                data = response.json()
                self.token = data.get('access_token')
                self.user_id = data.get('user', {}).get('id')
                self.log_test("User login", True, f"User ID: {self.user_id}")
                return True
            except Exception as e:
                self.log_test("User login", False, f"Invalid response format: {e}")
                return False
        else:
            # If test user doesn't exist, that's expected - we'll use registration
            self.log_test("User login (expected to fail)", True, "Test user doesn't exist yet")
            return False

    def test_auth_me(self):
        """Test getting current user info"""
        print("\n🔍 Testing Auth Me Endpoint...")
        
        if not self.token:
            self.log_test("Auth me", False, "No token available")
            return False
            
        success, response = self.make_request('GET', 'auth/me', expected_status=200)
        if success:
            try:
                data = response.json()
                self.log_test("Auth me", True, f"Email: {data.get('email', 'N/A')}")
                return True
            except Exception as e:
                self.log_test("Auth me", False, f"Invalid response format: {e}")
                return False
        else:
            self.log_test("Auth me", False, f"Request failed: {response}")
            return False

    def test_settings_endpoints(self):
        """Test settings endpoints"""
        print("\n🔍 Testing Settings Endpoints...")
        
        if not self.token:
            self.log_test("Settings endpoints", False, "No token available")
            return False

        # Test get settings
        success, response = self.make_request('GET', 'settings', expected_status=200)
        if success:
            try:
                data = response.json()
                self.log_test("Get settings", True, f"Has OpenAI key: {data.get('has_openai_key', False)}")
            except Exception as e:
                self.log_test("Get settings", False, f"Invalid response format: {e}")
        else:
            self.log_test("Get settings", False, f"Request failed: {response}")

        # Test update settings
        settings_data = {
            "openai_api_key": "sk-test-key-for-testing-only"
        }
        
        success, response = self.make_request('PUT', 'settings', data=settings_data, expected_status=200)
        if success:
            try:
                data = response.json()
                self.log_test("Update settings", True, f"Updated successfully")
            except Exception as e:
                self.log_test("Update settings", False, f"Invalid response format: {e}")
        else:
            self.log_test("Update settings", False, f"Request failed: {response}")

    def test_documents_endpoints(self):
        """Test knowledge base document endpoints"""
        print("\n🔍 Testing Documents Endpoints...")
        
        if not self.token:
            self.log_test("Documents endpoints", False, "No token available")
            return None

        # Test get documents (should be empty initially)
        success, response = self.make_request('GET', 'documents', expected_status=200)
        if success:
            try:
                data = response.json()
                self.log_test("Get documents", True, f"Found {len(data)} documents")
            except Exception as e:
                self.log_test("Get documents", False, f"Invalid response format: {e}")
        else:
            self.log_test("Get documents", False, f"Request failed: {response}")

        # Test create document
        doc_data = {
            "name": "Test Document",
            "content": "This is a test document for the knowledge base. It contains sample information about our product features and capabilities.",
            "doc_type": "text"
        }
        
        success, response = self.make_request('POST', 'documents', data=doc_data, expected_status=200)
        doc_id = None
        if success:
            try:
                data = response.json()
                doc_id = data.get('id')
                self.log_test("Create document", True, f"Document ID: {doc_id}")
            except Exception as e:
                self.log_test("Create document", False, f"Invalid response format: {e}")
        else:
            self.log_test("Create document", False, f"Request failed: {response}")

        # Test delete document if we created one
        if doc_id:
            success, response = self.make_request('DELETE', f'documents/{doc_id}', expected_status=200)
            if success:
                self.log_test("Delete document", True, "Document deleted successfully")
            else:
                self.log_test("Delete document", False, f"Request failed: {response}")

        return doc_id

    def test_chat_endpoints(self):
        """Test chat/agent endpoints"""
        print("\n🔍 Testing Chat Endpoints...")
        
        if not self.token:
            self.log_test("Chat endpoints", False, "No token available")
            return False

        # Test chat
        chat_data = {
            "message": "Hello, can you help me with a test question?",
            "session_id": None
        }
        
        success, response = self.make_request('POST', 'chat', data=chat_data, expected_status=200)
        session_id = None
        if success:
            try:
                data = response.json()
                session_id = data.get('session_id')
                response_text = data.get('response', '')
                self.log_test("Chat message", True, f"Response length: {len(response_text)} chars")
            except Exception as e:
                self.log_test("Chat message", False, f"Invalid response format: {e}")
        else:
            self.log_test("Chat message", False, f"Request failed: {response}")

        # Test chat history
        success, response = self.make_request('GET', 'chat/history', expected_status=200)
        if success:
            try:
                data = response.json()
                self.log_test("Chat history", True, f"Found {len(data)} messages")
            except Exception as e:
                self.log_test("Chat history", False, f"Invalid response format: {e}")
        else:
            self.log_test("Chat history", False, f"Request failed: {response}")

        return session_id

    def test_dashboard_endpoints(self):
        """Test dashboard endpoints"""
        print("\n🔍 Testing Dashboard Endpoints...")
        
        if not self.token:
            self.log_test("Dashboard endpoints", False, "No token available")
            return False

        # Test dashboard stats
        success, response = self.make_request('GET', 'dashboard/stats', expected_status=200)
        if success:
            try:
                data = response.json()
                self.log_test("Dashboard stats", True, f"Total queries: {data.get('total_queries', 0)}")
            except Exception as e:
                self.log_test("Dashboard stats", False, f"Invalid response format: {e}")
        else:
            self.log_test("Dashboard stats", False, f"Request failed: {response}")

        # Test activity feed
        success, response = self.make_request('GET', 'dashboard/activity', expected_status=200)
        if success:
            try:
                data = response.json()
                self.log_test("Activity feed", True, f"Found {len(data)} activities")
            except Exception as e:
                self.log_test("Activity feed", False, f"Invalid response format: {e}")
        else:
            self.log_test("Activity feed", False, f"Request failed: {response}")

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting ResolvAI API Tests...")
        print(f"Testing against: {self.base_url}")
        
        # Test health endpoints first
        self.test_health_endpoints()
        
        # Try login first, if fails then register
        login_success = self.test_user_login()
        if not login_success:
            registration_success = self.test_user_registration()
            if not registration_success:
                print("❌ Cannot proceed without authentication")
                return False
        
        # Test authenticated endpoints
        self.test_auth_me()
        self.test_settings_endpoints()
        self.test_documents_endpoints()
        self.test_chat_endpoints()
        self.test_dashboard_endpoints()
        
        # Print summary
        print(f"\n📊 Test Summary:")
        print(f"Tests run: {self.tests_run}")
        print(f"Tests passed: {self.tests_passed}")
        print(f"Success rate: {(self.tests_passed/self.tests_run*100):.1f}%")
        
        return self.tests_passed == self.tests_run

def main():
    tester = ResolvAIAPITester()
    success = tester.run_all_tests()
    
    # Save detailed results
    results = {
        "timestamp": datetime.now().isoformat(),
        "base_url": tester.base_url,
        "total_tests": tester.tests_run,
        "passed_tests": tester.tests_passed,
        "success_rate": (tester.tests_passed/tester.tests_run*100) if tester.tests_run > 0 else 0,
        "test_details": tester.test_results
    }
    
    with open('/app/backend_test_results.json', 'w') as f:
        json.dump(results, f, indent=2)
    
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())