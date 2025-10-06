#!/usr/bin/env python3
"""
Test script to verify the backend setup works correctly
"""

import sys
import os

# Add the project root to Python path
project_root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
sys.path.insert(0, project_root)

def test_imports():
    """Test that all imports work correctly"""
    try:
        from app.models.models import Celebrity, SessionLocal, Base, engine
        print("✅ Database models imported successfully")
        
        from app.services.agent import starfinder, parse_celebrity_info, system_prompt, tools
        print("✅ Agent services imported successfully")
        
        from app.main import app
        print("✅ Flask app imported successfully")
        
        return True
    except Exception as e:
        print(f"❌ Import error: {e}")
        return False

def test_database_connection():
    """Test database connection"""
    try:
        from app.models.models import SessionLocal
        session = SessionLocal()
        session.close()
        print("✅ Database connection successful")
        return True
    except Exception as e:
        print(f"❌ Database connection error: {e}")
        return False

def test_agent_functionality():
    """Test basic agent functionality"""
    try:
        from app.services.agent import parse_celebrity_info
        # Test with empty response
        result = parse_celebrity_info("")
        print("✅ Agent functionality accessible")
        return True
    except Exception as e:
        print(f"❌ Agent functionality error: {e}")
        return False

def main():
    """Run all tests"""
    print("🚀 Testing Celebrity Chatbot Backend Setup")
    print("-" * 50)
    
    tests = [
        test_imports,
        test_database_connection,
        test_agent_functionality
    ]
    
    passed = 0
    total = len(tests)
    
    for test in tests:
        if test():
            passed += 1
        print()
    
    print("-" * 50)
    print(f"Tests passed: {passed}/{total}")
    
    if passed == total:
        print("🎉 All tests passed! Backend is ready.")
        return True
    else:
        print("⚠️  Some tests failed. Please check the configuration.")
        return False

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)