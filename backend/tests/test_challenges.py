import requests
import json

def test_challenges():
    """Test challenge endpoints"""
    base_url = "http://localhost:8000"
    
    print("=== Testing Challenge Endpoints ===")
    
    # Test 1: Get all challenges
    print("\n1. Getting all challenges...")
    response = requests.get(f"{base_url}/api/challenges")
    assert response.status_code == 200
    data = response.json()
    assert data["success"] == True
    print(f"✅ Found {len(data['data'])} challenges")
    
    # Test 2: Get QEA challenges
    print("\n2. Getting QEA challenges...")
    response = requests.get(f"{base_url}/api/challenges?domain=qea")
    assert response.status_code == 200
    data = response.json()
    assert data["success"] == True
    qea_challenges = data["data"]
    print(f"✅ Found {len(qea_challenges)} QEA challenges")
    
    # Test 3: Get Full Stack challenges
    print("\n3. Getting Full Stack challenges...")
    response = requests.get(f"{base_url}/api/challenges?domain=fullstack")
    assert response.status_code == 200
    data = response.json()
    assert data["success"] == True
    fullstack_challenges = data["data"]
    print(f"✅ Found {len(fullstack_challenges)} Full Stack challenges")
    
    # Test 4: Get specific challenge
    print("\n4. Getting challenge by ID...")
    challenge_id = qea_challenges[0]["id"]
    response = requests.get(f"{base_url}/api/challenges/{challenge_id}")
    assert response.status_code == 200
    data = response.json()
    assert data["success"] == True
    challenge = data["data"]
    print(f"✅ Retrieved challenge: {challenge['title']}")
    
    print("\n=== All Tests Passed ===")

if __name__ == "__main__":
    test_challenges() 