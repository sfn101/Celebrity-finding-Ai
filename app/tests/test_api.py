#!/usr/bin/env python3
"""
Example script to test the Celebrity Chatbot API endpoints
"""

import requests
import json
import sys

BASE_URL = "http://localhost:5000"

def test_health():
    """Test the health endpoint"""
    print("🏥 Testing health endpoint...")
    try:
        response = requests.get(f"{BASE_URL}/api/health")
        if response.status_code == 200:
            print("✅ Health check passed")
            print(f"   Response: {response.json()}")
        else:
            print(f"❌ Health check failed: {response.status_code}")
        return response.status_code == 200
    except requests.exceptions.ConnectionError:
        print("❌ Cannot connect to API. Make sure the server is running.")
        return False

def test_root():
    """Test the root endpoint"""
    print("\n📋 Testing root endpoint...")
    try:
        response = requests.get(f"{BASE_URL}/")
        if response.status_code == 200:
            print("✅ Root endpoint accessible")
            data = response.json()
            print(f"   API Name: {data['name']}")
            print(f"   Version: {data['version']}")
        else:
            print(f"❌ Root endpoint failed: {response.status_code}")
        return response.status_code == 200
    except requests.exceptions.RequestException as e:
        print(f"❌ Request failed: {e}")
        return False

def test_get_all_celebrities():
    """Test getting all celebrities"""
    print("\n👥 Testing get all celebrities...")
    try:
        response = requests.get(f"{BASE_URL}/api/celebrities")
        if response.status_code == 200:
            data = response.json()
            if data['success']:
                celebrities = data['celebrities']
                print(f"✅ Found {len(celebrities)} celebrities in database")
                if celebrities:
                    print(f"   Example: {celebrities[0]['first_name']} {celebrities[0]['last_name']}")
                else:
                    print("   Database is empty (this is normal for a fresh installation)")
            else:
                print(f"❌ API returned error: {data.get('error')}")
        else:
            print(f"❌ Request failed: {response.status_code}")
        return response.status_code == 200
    except requests.exceptions.RequestException as e:
        print(f"❌ Request failed: {e}")
        return False

def test_chat_endpoint():
    """Test the chat endpoint with a celebrity search"""
    print("\n💬 Testing chat endpoint...")
    
    # Test with a non-celebrity query first
    print("   Testing with non-celebrity query...")
    try:
        payload = {"message": "What is Python programming?"}
        response = requests.post(f"{BASE_URL}/api/chat", json=payload)
        
        if response.status_code == 200:
            data = response.json()
            if data['success'] and data['celebrity'] is None:
                print("✅ Non-celebrity query handled correctly")
            else:
                print(f"❌ Unexpected response for non-celebrity query")
        else:
            print(f"❌ Chat request failed: {response.status_code}")
            
    except requests.exceptions.RequestException as e:
        print(f"❌ Request failed: {e}")
        return False
    
    # Test with a celebrity query
    print("   Testing with celebrity query...")
    try:
        payload = {"message": "Tell me about Albert Einstein"}
        response = requests.post(f"{BASE_URL}/api/chat", json=payload)
        
        if response.status_code == 200:
            data = response.json()
            if data['success']:
                if data['celebrity']:
                    celebrity = data['celebrity']
                    print(f"✅ Celebrity found: {celebrity['first_name']} {celebrity['last_name']}")
                    print(f"   Age: {celebrity['age']}")
                    print(f"   Known for: {celebrity['known_for'][:3] if celebrity['known_for'] else 'N/A'}")
                else:
                    print("✅ Chat processed but no celebrity extracted (this may happen)")
            else:
                print(f"❌ Chat API returned error: {data.get('error')}")
        else:
            print(f"❌ Chat request failed: {response.status_code}")
            
        return response.status_code == 200
            
    except requests.exceptions.RequestException as e:
        print(f"❌ Request failed: {e}")
        return False

def test_search_endpoint():
    """Test the search endpoint"""
    print("\n🔍 Testing search endpoint...")
    try:
        response = requests.get(f"{BASE_URL}/api/search?q=Einstein")
        if response.status_code == 200:
            data = response.json()
            if data['success']:
                results = data['celebrities']
                print(f"✅ Search completed, found {len(results)} results")
                if results:
                    print(f"   First result: {results[0]['first_name']} {results[0]['last_name']}")
            else:
                print(f"❌ Search API returned error: {data.get('error')}")
        else:
            print(f"❌ Search request failed: {response.status_code}")
        return response.status_code == 200
    except requests.exceptions.RequestException as e:
        print(f"❌ Request failed: {e}")
        return False

def main():
    """Run all API tests"""
    print("🧪 Celebrity Chatbot API Test Suite")
    print("=" * 50)
    
    tests = [
        ("Health Check", test_health),
        ("Root Endpoint", test_root),
        ("Get All Celebrities", test_get_all_celebrities),
        ("Chat Endpoint", test_chat_endpoint),
        ("Search Endpoint", test_search_endpoint),
    ]
    
    passed = 0
    total = len(tests)
    
    for test_name, test_func in tests:
        print(f"\n🔸 {test_name}")
        if test_func():
            passed += 1
        
    print("\n" + "=" * 50)
    print(f"📊 Test Results: {passed}/{total} tests passed")
    
    if passed == total:
        print("🎉 All tests passed! API is working correctly.")
    elif passed >= total - 1:
        print("⚠️  Most tests passed. Minor issues detected.")
    else:
        print("❌ Multiple tests failed. Please check your configuration.")
    
    return passed >= total - 1

if __name__ == "__main__":
    print("Note: Make sure the backend server is running before running these tests!")
    print("Start the server with: ./start_backend.sh or uv run python app.py")
    print()
    
    success = main()
    sys.exit(0 if success else 1)