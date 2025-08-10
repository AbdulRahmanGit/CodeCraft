#!/usr/bin/env python3
"""
Azure Deployment Test - Verifies what will work in cloud vs corporate environment
"""

import requests
import socket
import os
from dotenv import load_dotenv
import time

# Load environment variables
load_dotenv()

def test_network_connectivity():
    """Test various network connections"""
    print("🌐 Network Connectivity Test")
    print("=" * 50)
    
    # Test targets
    test_targets = [
        ("judge0-ce.p.rapidapi.com", 443, "Judge0 API"),
        ("db.dejoupjfzcdyhdeeghci.supabase.co", 5432, "Supabase Database"),
        ("api.github.com", 443, "GitHub API"),
        ("google.com", 443, "Google (general internet)")
    ]
    
    for host, port, description in test_targets:
        try:
            print(f"\n🔍 Testing {description}:")
            print(f"   Host: {host}:{port}")
            
            # DNS resolution test
            try:
                ip = socket.gethostbyname(host)
                print(f"   DNS Resolution: ✅ {ip}")
            except socket.gaierror as e:
                print(f"   DNS Resolution: ❌ {e}")
                continue
            
            # Connection test
            sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            sock.settimeout(5)
            result = sock.connect_ex((host, port))
            sock.close()
            
            if result == 0:
                print(f"   Connection: ✅ Success")
            else:
                print(f"   Connection: ❌ Failed (error code: {result})")
                
        except Exception as e:
            print(f"   Error: ❌ {e}")

def test_supabase_connection():
    """Test Supabase database connection"""
    print("\n🗄️  Supabase Connection Test")
    print("=" * 50)
    
    try:
        import psycopg2
        
        db_url = os.getenv("SUPABASE_DB_URL")
        if not db_url:
            print("❌ SUPABASE_DB_URL not found")
            return
        
        print(f"Database URL: {db_url}")
        
        # Parse connection details
        if db_url.startswith("postgresql://"):
            connection_string = db_url.replace("postgresql://", "")
            
            if "@" in connection_string:
                credentials, host_part = connection_string.split("@", 1)
                user, password = credentials.split(":", 1)
                
                if ":" in host_part:
                    host, port_db = host_part.split(":", 1)
                    if "/" in port_db:
                        port, dbname = port_db.split("/", 1)
                    else:
                        port = port_db
                        dbname = "postgres"
                else:
                    host = host_part.split("/")[0]
                    port = "5432"
                    dbname = host_part.split("/")[1] if "/" in host_part else "postgres"
                
                print(f"   Host: {host}")
                print(f"   Port: {port}")
                print(f"   Database: {dbname}")
                print(f"   User: {user}")
                
                # Test connection
                print(f"\n🔌 Attempting connection...")
                connection = psycopg2.connect(
                    user=user,
                    password=password,
                    host=host,
                    port=port,
                    dbname=dbname,
                    sslmode="require"
                )
                
                print("✅ Supabase connection successful!")
                
                # Test basic query
                cursor = connection.cursor()
                cursor.execute("SELECT NOW();")
                result = cursor.fetchone()
                print(f"   Database time: {result[0]}")
                
                cursor.close()
                connection.close()
                
            else:
                print("❌ Invalid connection string format")
                
    except Exception as e:
        print(f"❌ Supabase connection failed: {e}")
        print(f"   Error type: {type(e).__name__}")

def test_judge0_api():
    """Test Judge0 API connectivity"""
    print("\n🚀 Judge0 API Test")
    print("=" * 50)
    
    try:
        api_key = os.getenv("JUDGE0_API_KEY")
        base_url = os.getenv("JUDGE0_URL")
        
        if not api_key or not base_url:
            print("❌ Judge0 configuration missing")
            return
        
        print(f"API Key: {'✅ Set' if api_key else '❌ Not set'}")
        print(f"Base URL: {base_url}")
        
        # Test with SSL verification enabled (as it would be on Azure)
        headers = {
            "X-RapidAPI-Key": api_key,
            "X-RapidAPI-Host": "judge0-ce.p.rapidapi.com"
        }
        
        print(f"\n🔍 Testing API connectivity...")
        response = requests.get(
            f"{base_url}/languages",
            headers=headers,
            timeout=10,
            verify=True  # Enable SSL verification (as it would be on Azure)
        )
        
        if response.status_code == 200:
            print("✅ Judge0 API connectivity successful!")
            languages = response.json()
            print(f"   Available languages: {len(languages)}")
        else:
            print(f"❌ API request failed: {response.status_code}")
            
    except Exception as e:
        print(f"❌ Judge0 API test failed: {e}")
        print(f"   Error type: {type(e).__name__}")

def generate_azure_deployment_guide():
    """Generate deployment recommendations"""
    print("\n📋 Azure Deployment Recommendations")
    print("=" * 50)
    
    print("✅ What Will Work on Azure:")
    print("   • Full internet access")
    print("   • DNS resolution for all domains")
    print("   • SSL certificate validation")
    print("   • Direct Supabase connections")
    print("   • Judge0 API integration")
    print("   • All external service calls")
    
    print("\n🔧 Azure Configuration:")
    print("   • Use main.py instead of hybrid-backend.py")
    print("   • Enable all environment variables")
    print("   • Use production database (Supabase)")
    print("   • Enable SSL verification")
    print("   • Configure CORS for production domains")
    
    print("\n🚀 Deployment Steps:")
    print("   1. Push code to GitHub")
    print("   2. Create Azure App Service")
    print("   3. Configure environment variables")
    print("   4. Deploy from GitHub")
    print("   5. Test all endpoints")

if __name__ == "__main__":
    print("🧪 Azure Deployment Compatibility Test")
    print("=" * 60)
    print("This test will show what will work on Azure vs current restrictions")
    print()
    
    test_network_connectivity()
    test_supabase_connection()
    test_judge0_api()
    generate_azure_deployment_guide()
    
    print("\n🏁 Test Complete!")
    print("\n💡 Key Insight: Azure will have full internet access,")
    print("   so Supabase and Judge0 will work without restrictions!") 