#!/usr/bin/env python3
"""
Test script to verify the improved AI agent functionality
"""

import os
import sys
import time
import logging

# Add app to path
sys.path.append(os.path.dirname(__file__))

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

def test_agent():
    """Test the improved agent with various queries"""
    try:
        from app.services.agent import starfinder, parse_celebrity_info_safe, system_prompt, tools
        
        test_queries = [
            "who is barack obama",
            "tell me about elon musk", 
            "who is jack sparrow",
            "what is python programming",  # Non-celebrity query
            "robert downey jr iron man"
        ]
        
        print("🧪 Testing Improved AI Agent")
        print("=" * 50)
        
        for i, query in enumerate(test_queries, 1):
            print(f"\n📝 Test {i}: {query}")
            print("-" * 40)
            
            start_time = time.time()
            
            try:
                # Test the starfinder function
                result = starfinder(query, system_prompt, tools, max_iterations=3)
                duration = time.time() - start_time
                
                print(f"⏱️  Duration: {duration:.2f}s")
                print(f"📄 Response: {result[:200]}...")
                
                # Test parsing if it's a valid celebrity response
                if result and "Answer:" in result:
                    try:
                        celebrity_info = parse_celebrity_info_safe(result)
                        if celebrity_info and celebrity_info.first_name:
                            print(f"✅ Parsed: {celebrity_info.first_name} {celebrity_info.last_name or ''}")
                        else:
                            print("ℹ️  No celebrity info parsed (likely non-celebrity query)")
                    except Exception as e:
                        print(f"❌ Parsing error: {e}")
                else:
                    print("❌ No valid response received")
                    
            except Exception as e:
                duration = time.time() - start_time
                print(f"❌ Error after {duration:.2f}s: {e}")
        
        print("\n🎉 Agent testing completed!")
        
    except ImportError as e:
        print(f"❌ Import error: {e}")
        print("Make sure all dependencies are installed with 'uv sync'")
    except Exception as e:
        print(f"❌ Unexpected error: {e}")

def test_caching():
    """Test the caching functionality"""
    try:
        from app.services.agent import search_the_web
        
        print("\n🗄️ Testing Search Caching")
        print("=" * 30)
        
        query = "Barack Obama biography"
        
        # First search (should cache)
        print("First search (should hit API)...")
        start1 = time.time()
        result1 = search_the_web(query)
        duration1 = time.time() - start1
        print(f"Duration: {duration1:.2f}s")
        
        # Second search (should use cache)
        print("Second search (should use cache)...")
        start2 = time.time()
        result2 = search_the_web(query)
        duration2 = time.time() - start2
        print(f"Duration: {duration2:.2f}s")
        
        # Verify cache worked
        if duration2 < duration1 * 0.5:  # Cache should be significantly faster
            print("✅ Caching appears to be working!")
        else:
            print("⚠️ Caching may not be working as expected")
            
    except Exception as e:
        print(f"❌ Caching test error: {e}")

if __name__ == "__main__":
    test_agent()
    test_caching()