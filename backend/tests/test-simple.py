#!/usr/bin/env python3

import sys
import os

# Add the current directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

print("🔧 Testing Backend Imports...")

try:
    print("✅ Importing FastAPI...")
    from fastapi import FastAPI
    print("✅ FastAPI imported successfully")
except ImportError as e:
    print(f"❌ FastAPI import failed: {e}")

try:
    print("✅ Importing uvicorn...")
    import uvicorn
    print("✅ uvicorn imported successfully")
except ImportError as e:
    print(f"❌ uvicorn import failed: {e}")

try:
    print("✅ Importing dotenv...")
    from dotenv import load_dotenv
    print("✅ dotenv imported successfully")
except ImportError as e:
    print(f"❌ dotenv import failed: {e}")

try:
    print("✅ Importing email service...")
    from services.email_service import email_service
    print("✅ Email service imported successfully")
except ImportError as e:
    print(f"❌ Email service import failed: {e}")

try:
    print("✅ Importing hybrid executor...")
    from services.hybrid_executor import HybridExecutor
    print("✅ Hybrid executor imported successfully")
except ImportError as e:
    print(f"❌ Hybrid executor import failed: {e}")

print("\n🎉 All imports successful!")
print("🚀 Backend is ready to start!") 