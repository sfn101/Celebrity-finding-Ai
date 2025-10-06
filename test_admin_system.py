#!/usr/bin/env python3
"""
Test script for the Celebrity Chatbot Admin System
This script tests the admin authentication and management functionality
"""

import requests
import json

# Configuration
BASE_URL = "http://localhost:5000"
ADMIN_USERNAME = "admin"
ADMIN_PASSWORD = "supersecretpassword"

class AdminTester:
    def __init__(self):
        self.session = requests.Session()
        
    def test_health_check(self):
        """Test if the API is running"""
        print("🏥 Testing health check...")
        try:
            response = self.session.get(f"{BASE_URL}/api/health")
            if response.status_code == 200:
                print("✅ API is healthy")
                return True
            else:
                print(f"❌ API unhealthy: {response.status_code}")
                return False
        except Exception as e:
            print(f"❌ Health check failed: {e}")
            return False
    
    def test_admin_login(self):
        """Test admin authentication"""
        print("🔐 Testing admin login...")
        try:
            response = self.session.post(f"{BASE_URL}/api/login", json={
                "username": ADMIN_USERNAME,
                "password": ADMIN_PASSWORD
            })
            
            if response.status_code == 200:
                data = response.json()
                if data.get("success"):
                    print("✅ Admin login successful")
                    return True
                else:
                    print(f"❌ Login failed: {data.get('error')}")
                    return False
            else:
                print(f"❌ Login request failed: {response.status_code}")
                return False
        except Exception as e:
            print(f"❌ Login test failed: {e}")
            return False
    
    def test_auth_check(self):
        """Test authentication status check"""
        print("🔍 Testing auth check...")
        try:
            response = self.session.get(f"{BASE_URL}/api/check-auth")
            if response.status_code == 200:
                data = response.json()
                is_admin = data.get("is_admin", False)
                if is_admin:
                    print("✅ Admin session verified")
                    return True
                else:
                    print("❌ Not authenticated as admin")
                    return False
            else:
                print(f"❌ Auth check failed: {response.status_code}")
                return False
        except Exception as e:
            print(f"❌ Auth check test failed: {e}")
            return False
    
    def test_protected_endpoint(self):
        """Test access to protected admin endpoint"""
        print("🛡️ Testing protected endpoint...")
        try:
            response = self.session.get(f"{BASE_URL}/api/celebrities")
            if response.status_code == 200:
                data = response.json()
                if data.get("success"):
                    celebrities = data.get("celebrities", [])
                    print(f"✅ Protected endpoint accessible. Found {len(celebrities)} celebrities")
                    return True
                else:
                    print(f"❌ Protected endpoint failed: {data.get('error')}")
                    return False
            elif response.status_code == 401:
                print("❌ Access denied - authentication required")
                return False
            else:
                print(f"❌ Protected endpoint error: {response.status_code}")
                return False
        except Exception as e:
            print(f"❌ Protected endpoint test failed: {e}")
            return False
    
    def test_public_endpoint(self):
        """Test public celebrity search endpoint"""
        print("🌍 Testing public endpoint...")
        try:
            response = self.session.post(f"{BASE_URL}/api/celebrity", json={
                "name": "Test Celebrity"
            })
            
            if response.status_code in [200, 500]:  # 500 might be expected if AI service is down
                data = response.json()
                print(f"✅ Public endpoint accessible. Response: {data.get('success', 'unknown')}")
                return True
            else:
                print(f"❌ Public endpoint error: {response.status_code}")
                return False
        except Exception as e:
            print(f"❌ Public endpoint test failed: {e}")
            return False
    
    def test_admin_logout(self):
        """Test admin logout"""
        print("🚪 Testing admin logout...")
        try:
            response = self.session.post(f"{BASE_URL}/api/logout")
            if response.status_code == 200:
                data = response.json()
                if data.get("success"):
                    print("✅ Admin logout successful")
                    return True
                else:
                    print(f"❌ Logout failed: {data.get('error')}")
                    return False
            else:
                print(f"❌ Logout request failed: {response.status_code}")
                return False
        except Exception as e:
            print(f"❌ Logout test failed: {e}")
            return False
    
    def test_unauthorized_access(self):
        """Test that protected endpoints are blocked after logout"""
        print("🚫 Testing unauthorized access...")
        try:
            response = self.session.get(f"{BASE_URL}/api/celebrities")
            if response.status_code == 401:
                print("✅ Protected endpoint properly blocked")
                return True
            else:
                print(f"❌ Protected endpoint not properly secured: {response.status_code}")
                return False
        except Exception as e:
            print(f"❌ Unauthorized access test failed: {e}")
            return False
    
    def run_all_tests(self):
        """Run all admin system tests"""
        print("🚀 Starting Celebrity Chatbot Admin System Tests")
        print("=" * 60)
        
        tests = [
            ("Health Check", self.test_health_check),
            ("Admin Login", self.test_admin_login),
            ("Auth Check", self.test_auth_check),
            ("Protected Endpoint", self.test_protected_endpoint),
            ("Public Endpoint", self.test_public_endpoint),
            ("Admin Logout", self.test_admin_logout),
            ("Unauthorized Access", self.test_unauthorized_access),
        ]
        
        passed = 0
        total = len(tests)
        
        for test_name, test_func in tests:
            print(f"\n📋 {test_name}")
            print("-" * 30)
            if test_func():
                passed += 1
            print()
        
        print("=" * 60)
        print(f"🎯 Test Results: {passed}/{total} tests passed")
        
        if passed == total:
            print("🎉 All tests passed! Admin system is working correctly.")
        else:
            print("⚠️ Some tests failed. Check the output above for details.")
        
        return passed == total

if __name__ == "__main__":
    tester = AdminTester()
    success = tester.run_all_tests()
    exit(0 if success else 1)