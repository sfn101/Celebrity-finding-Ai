#!/usr/bin/env python3
"""
Simple test for misspelling correction
"""

import os
import sys
sys.path.append(os.path.dirname(__file__))

from app.services.agent import starfinder, parse_celebrity_info_safe, system_prompt, tools
import time

def test_simple_misspelling():
    """Test simple misspelling cases"""
    
    print("🧪 Testing Simple Misspelling Correction")
    print("=" * 50)
    
    test_cases = [
        "tom cruse",
        "elon maks", 
        "the rock",
        "rdj"
    ]
    
    for query in test_cases:
        print(f"\n📝 Testing: '{query}'")
        print("-" * 30)
        
        try:
            start_time = time.time()
            response = starfinder(query, system_prompt, tools, max_iterations=2)
            duration = time.time() - start_time
            
            print(f"⏱️  Duration: {duration:.2f}s")
            print(f"📄 Response: {response}")
            
            # Try to parse
            celebrity_info = parse_celebrity_info_safe(response)
            if celebrity_info and (celebrity_info.first_name or celebrity_info.nickname):
                name = f"{celebrity_info.first_name or ''} {celebrity_info.last_name or ''}".strip()
                print(f"✅ Identified: {name}")
            else:
                print("❌ Failed to identify celebrity")
                
        except Exception as e:
            print(f"❌ Error: {e}")

if __name__ == "__main__":
    test_simple_misspelling()