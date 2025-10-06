#!/usr/bin/env python3
"""
Test runner for Celebrity Chatbot Backend
Runs all tests from the project root directory
"""

import sys
import os
import subprocess
from pathlib import Path

# Get the project root directory
project_root = Path(__file__).parent
os.chdir(project_root)

def run_test(test_name, test_path):
    """Run a specific test and return success status"""
    print(f"🧪 Running {test_name}...")
    try:
        result = subprocess.run([
            sys.executable, str(test_path)
        ], capture_output=True, text=True, cwd=project_root)
        
        if result.returncode == 0:
            print(f"✅ {test_name} passed")
            if result.stdout:
                # Print the output but indent it
                for line in result.stdout.strip().split('\n'):
                    print(f"   {line}")
            return True
        else:
            print(f"❌ {test_name} failed")
            if result.stderr:
                for line in result.stderr.strip().split('\n'):
                    print(f"   ERROR: {line}")
            if result.stdout:
                for line in result.stdout.strip().split('\n'):
                    print(f"   {line}")
            return False
    except Exception as e:
        print(f"❌ {test_name} failed with exception: {e}")
        return False

def main():
    """Run all tests"""
    print("🚀 Celebrity Chatbot Backend - Test Suite")
    print("=" * 50)
    
    tests = [
        ("Setup Test", "app/tests/test_setup.py"),
        ("API Test", "app/tests/test_api.py"),
    ]
    
    passed = 0
    total = len(tests)
    
    for test_name, test_path in tests:
        if run_test(test_name, test_path):
            passed += 1
        print()  # Add spacing between tests
    
    print("=" * 50)
    print(f"📊 Overall Results: {passed}/{total} test suites passed")
    
    if passed == total:
        print("🎉 All tests passed!")
        return True
    else:
        print("⚠️  Some tests failed. Check the output above.")
        return False

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)