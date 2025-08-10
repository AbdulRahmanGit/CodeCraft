#!/usr/bin/env python3
"""
Simple startup script for CodeCraft Backend
Works in corporate environments with minimal dependencies
"""

import os
import sys

def main():
    print("🚀 Starting CodeCraft Backend (Corporate Edition)")
    print("=" * 50)
    
    # Try to run the simple backend
    try:
        # Import and run the simple backend
        import simple_backend
        simple_backend.main()
    except ImportError as e:
        print(f"❌ Import error: {e}")
        print("💡 Trying alternative startup...")
        
        # Fallback: Try to run with minimal dependencies
        try:
            import simple_backend
            print("✅ Simple backend imported successfully")
            simple_backend.main()
        except Exception as e:
            print(f"❌ Failed to start backend: {e}")
            print("\n🔧 Troubleshooting steps:")
            print("1. Make sure you're in the backend directory")
            print("2. Try: python simple-backend.py")
            print("3. Check if Python 3.7+ is installed")
            print("4. Contact IT if corporate restrictions apply")

if __name__ == "__main__":
    main() 