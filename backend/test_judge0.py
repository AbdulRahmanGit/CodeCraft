import requests
import json
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Get Judge0 configuration
JUDGE0_API_KEY = os.getenv("JUDGE0_API_KEY")
JUDGE0_URL = os.getenv("JUDGE0_URL")

print(f"🔧 Testing Judge0 Integration")
print(f"   API Key: {'✅ Set' if JUDGE0_API_KEY else '❌ Not set'}")
print(f"   Base URL: {JUDGE0_URL}")
print()

# Test 1: Basic connectivity to Judge0
print("🧪 Test 1: Basic API Connectivity")
try:
    headers = {
        "X-RapidAPI-Key": JUDGE0_API_KEY,
        "X-RapidAPI-Host": "judge0-ce.p.rapidapi.com"
    }
    
    # Test languages endpoint
    response = requests.get(f"{JUDGE0_URL}/languages", headers=headers, timeout=10)
    
    if response.status_code == 200:
        print("✅ Successfully connected to Judge0 API")
        languages = response.json()
        print(f"   Available languages: {len(languages)}")
        
        # Show some supported languages
        supported_langs = ["python", "javascript", "java", "cpp", "c"]
        for lang in supported_langs:
            lang_info = next((l for l in languages if l.get('name', '').lower() == lang), None)
            if lang_info:
                print(f"   - {lang}: ID {lang_info.get('id')}")
    else:
        print(f"❌ API request failed: {response.status_code}")
        print(f"   Response: {response.text[:200]}")
        
except Exception as e:
    print(f"❌ Connection failed: {e}")
    print(f"   Error type: {type(e).__name__}")

print()

# Test 2: Code execution test
print("🧪 Test 2: Simple Code Execution")
try:
    # Simple Python code
    test_code = "print('Hello from Judge0!')"
    
    # Submit code
    submit_data = {
        "source_code": test_code,
        "language_id": 71,  # Python 3.8
        "stdin": ""
    }
    
    print(f"   Submitting Python code: {test_code}")
    response = requests.post(
        f"{JUDGE0_URL}/submissions",
        headers=headers,
        json=submit_data,
        timeout=10
    )
    
    if response.status_code == 201:
        submission = response.json()
        token = submission.get('token')
        print(f"   ✅ Code submitted successfully! Token: {token}")
        
        # Wait a moment and get results
        import time
        time.sleep(2)
        
        result_response = requests.get(
            f"{JUDGE0_URL}/submissions/{token}",
            headers=headers,
            timeout=10
        )
        
        if result_response.status_code == 200:
            result = result_response.json()
            status = result.get('status', {})
            print(f"   📊 Execution Status: {status.get('description', 'Unknown')}")
            
            if result.get('stdout'):
                print(f"   📤 Output: {result.get('stdout').strip()}")
            if result.get('stderr'):
                print(f"   ⚠️  Errors: {result.get('stderr').strip()}")
        else:
            print(f"   ❌ Failed to get results: {result_response.status_code}")
            
    else:
        print(f"   ❌ Code submission failed: {response.status_code}")
        print(f"      Response: {response.text[:200]}")
        
except Exception as e:
    print(f"   ❌ Code execution test failed: {e}")

print()

# Test 3: Network connectivity test
print("🧪 Test 3: Network Connectivity")
try:
    import socket
    
    # Test basic network connectivity
    host = "judge0-ce.p.rapidapi.com"
    port = 443  # HTTPS port
    
    print(f"   Testing connection to {host}:{port}")
    sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    sock.settimeout(5)
    result = sock.connect_ex((host, port))
    
    if result == 0:
        print("   ✅ Network connectivity successful")
    else:
        print(f"   ❌ Network connectivity failed (error code: {result})")
    
    sock.close()
    
except Exception as e:
    print(f"   ❌ Network test failed: {e}")

print("\n🏁 Judge0 Integration Test Complete!") 