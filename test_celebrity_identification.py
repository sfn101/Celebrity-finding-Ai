#!/usr/bin/env python3
"""
Test script to verify improved celebrity identification with misspellings and contextual clues
"""

import os
import sys
sys.path.append(os.path.dirname(__file__))

from app.services.agent import starfinder, parse_celebrity_info_safe, system_prompt, tools
import time

def test_celebrity_identification():
    """Test the improved celebrity identification capabilities"""
    
    print("🧪 Testing Improved Celebrity Identification")
    print("=" * 60)
    
    test_cases = [
        # Misspellings
        ("tom cruse", "Tom Cruise"),
        ("elon maks", "Elon Musk"), 
        ("opra winfre", "Oprah Winfrey"),
        ("leonardo decaprio", "Leonardo DiCaprio"),
        
        # Contextual clues - roles
        ("who played iron man", "Robert Downey Jr"),
        ("actor who played batman in dark knight", "Christian Bale"),
        ("guy who played jack sparrow", "Johnny Depp"),
        
        # Contextual clues - quotes  
        ('who said "I\'ll be back"', "Arnold Schwarzenegger"),
        ('who said "may the force be with you"', "Star Wars character"),
        
        # Nicknames and partial names
        ("the rock", "Dwayne Johnson"),
        ("rdj", "Robert Downey Jr"),
        ("jlo", "Jennifer Lopez"),
        ("madonna", "Madonna"),
        
        # Descriptions
        ("former wrestler turned actor", "Multiple possible matches"),
        ("richest person in the world", "Varies by year"),
        
        # Non-celebrity
        ("what is python programming", "Non-celebrity query"),
    ]
    
    successful_identifications = 0
    total_tests = len(test_cases)
    
    for i, (query, expected_context) in enumerate(test_cases, 1):
        print(f"\n📝 Test {i}/{total_tests}: '{query}'")
        print(f"Expected context: {expected_context}")
        print("-" * 50)
        
        try:
            start_time = time.time()
            
            # Test the agent
            response = starfinder(query, system_prompt, tools, max_iterations=3)
            
            duration = time.time() - start_time
            print(f"⏱️  Duration: {duration:.2f}s")
            
            if response:
                print(f"📄 Response preview: {response[:200]}...")
                
                # Try to parse the result
                try:
                    celebrity_info = parse_celebrity_info_safe(response)
                    
                    if celebrity_info and (celebrity_info.first_name or celebrity_info.nickname):
                        name = f"{celebrity_info.first_name or ''} {celebrity_info.last_name or ''}".strip()
                        if not name:
                            name = celebrity_info.nickname or "Parsed but no name"
                        print(f"✅ Successfully identified: {name}")
                        successful_identifications += 1
                    else:
                        print("ℹ️  No celebrity info parsed (likely non-celebrity or failed identification)")
                        
                except Exception as e:
                    print(f"❌ Parsing error: {e}")
                    
            else:
                print("❌ No response from agent")
                
        except Exception as e:
            print(f"❌ Test error: {e}")
            
    print(f"\n🎉 Celebrity Identification Test Results")
    print("=" * 50)
    print(f"Successful identifications: {successful_identifications}/{total_tests}")
    print(f"Success rate: {(successful_identifications/total_tests)*100:.1f}%")
    
    if successful_identifications >= total_tests * 0.7:  # 70% success rate threshold
        print("✅ Celebrity identification system is working well!")
    else:
        print("⚠️  Celebrity identification needs improvement")

def test_specific_misspelling():
    """Test a specific misspelling case in detail"""
    print("\n" + "="*60)
    print("🔍 DETAILED MISSPELLING TEST")
    print("="*60)
    
    query = "tell me about tom cruse"
    print(f"Query: '{query}' (should identify Tom Cruise)")
    
    response = starfinder(query, system_prompt, tools, max_iterations=3)
    
    print(f"\nFull Response:\n{response}")
    
    celebrity_info = parse_celebrity_info_safe(response)
    print(f"\nParsed Info:")
    print(f"- Name: {celebrity_info.first_name} {celebrity_info.last_name}")
    print(f"- Age: {celebrity_info.age}")
    print(f"- Known for: {celebrity_info.known_for}")
    
    return celebrity_info

if __name__ == "__main__":
    # Test the celebrity identification
    test_celebrity_identification()
    
    # Test a specific case in detail
    test_specific_misspelling()