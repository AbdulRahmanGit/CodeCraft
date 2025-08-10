#!/usr/bin/env python3
"""
Simple test to verify basic functionality
"""

def test_python():
    print("✅ Python is working!")
    return True

def test_language_support():
    languages = ['python', 'javascript', 'java', 'cpp', 'csharp', 'go', 'rust', 'typescript']
    print(f"🎯 Supported languages: {', '.join(languages)}")
    return languages

if __name__ == "__main__":
    test_python()
    test_language_support()
    print("🚀 Basic functionality test completed!") 