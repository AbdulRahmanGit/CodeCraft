#!/usr/bin/env python3

import asyncio
import sys
import os

# Add the current directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

async def test_backend_direct():
    print("🧪 Testing Backend Direct Execution...\n")
    
    try:
        # Import the main app
        from main import app
        from fastapi.testclient import TestClient
        
        client = TestClient(app)
        
        # Test execution endpoint
        print("1. Testing /execute endpoint...")
        response = client.post("/execute", json={
            "code": "print('Hello, World!')",
            "language": "python",
            "test_cases": []
        })
        
        print(f"   Status Code: {response.status_code}")
        print(f"   Response: {response.json()}")
        
        if response.status_code == 200:
            result = response.json()
            if result.get("status") == "completed":
                print("✅ Execution successful!")
                print(f"   Output: {result.get('output', '')}")
                print(f"   Time: {result.get('execution_time', 0)}ms")
            else:
                print(f"❌ Execution failed: {result.get('error', 'Unknown error')}")
        else:
            print(f"❌ Request failed: {response.status_code}")
            
    except Exception as e:
        print(f"❌ Test failed: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(test_backend_direct()) 