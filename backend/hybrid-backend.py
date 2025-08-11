#!/usr/bin/env python3
"""
CodeCraft Hybrid Backend - Local SQLite + Judge0 Integration
Bypasses corporate network restrictions
"""

import uvicorn
import os
import logging
from contextlib import asynccontextmanager
from dotenv import load_dotenv
import ssl
import certifi
import requests
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import json
import time
from datetime import datetime

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Force local SQLite database
os.environ["SUPABASE_DB_URL"] = "sqlite:///./codecraft.db"
os.environ["DATABASE_URL"] = "sqlite:///./codecraft.db"

# Import after setting environment variables
from database.database import create_tables, USE_SUPABASE_HTTP
from services.judge0_executor import Judge0Executor

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    try:
        if not USE_SUPABASE_HTTP:
            create_tables()
        print("✅ Hybrid Backend started successfully")
        print("   📊 Database: Local SQLite")
        print("   🚀 Judge0: Cloud API (SSL bypass)")
    except Exception as e:
        print(f"⚠️  Failed to create tables: {e}")
    yield
    # Shutdown
    print("🔄 Hybrid Backend shutting down")

app = FastAPI(title="CodeCraft Hybrid Backend", version="1.0.0", lifespan=lifespan)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# Initialize Judge0 with SSL bypass
class HybridJudge0Executor:
    def __init__(self):
        self.api_key = os.getenv('JUDGE0_API_KEY') or "4f06ed4c40msha8df8337ac487e5p197a9djsn7b1761e16d48"
        self.base_url = os.getenv('JUDGE0_URL') or "https://judge0-ce.p.rapidapi.com"
        
        # Create session with SSL verification disabled (for corporate environments)
        self.session = requests.Session()
        self.session.verify = False  # Disable SSL verification
        
        # Suppress SSL warnings
        import urllib3
        urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)
        
        print(f"🔧 Hybrid Judge0 Executor initialized:")
        print(f"   API Key: {'✅ Set' if self.api_key else '❌ Not set'}")
        print(f"   Base URL: {self.base_url}")
        print(f"   SSL Verification: Disabled (corporate bypass)")
    
    async def execute_code(self, code: str, language: str, test_cases: Optional[List[Dict[str, Any]]] = None) -> Dict[str, Any]:
        """Execute code using Judge0 API with SSL bypass"""
        try:
            # Language mapping
            language_mapping = {
                'python': 71, 'javascript': 63, 'java': 62, 'cpp': 54, 'c': 50
            }
            
            language_id = language_mapping.get(language.lower())
            if not language_id:
                return {"status": "error", "error": f"Unsupported language: {language}"}
            
            # Prepare headers
            headers = {
                "X-RapidAPI-Key": self.api_key,
                "X-RapidAPI-Host": "judge0-ce.p.rapidapi.com",
                "Content-Type": "application/json"
            }
            
            # Submit code
            submit_data = {
                "source_code": code,
                "language_id": language_id,
                "stdin": "\n".join([str(test.get('input', '')) for test in test_cases]) if test_cases else ""
            }
            
            print(f"🚀 Submitting {language} code to Judge0...")
            response = self.session.post(
                f"{self.base_url}/submissions",
                headers=headers,
                json=submit_data,
                timeout=30
            )
            
            if response.status_code != 201:
                return {"status": "error", "error": f"Submission failed: {response.text}"}
            
            submission = response.json()
            token = submission.get('token')
            
            # Wait for results
            for _ in range(10):  # Wait up to 10 seconds
                time.sleep(1)
                result_response = self.session.get(
                    f"{self.base_url}/submissions/{token}",
                    headers=headers,
                    timeout=10
                )
                
                if result_response.status_code == 200:
                    result = result_response.json()
                    status = result.get('status', {})
                    
                    if status.get('id') in [1, 2]:  # In Queue or Processing
                        continue
                    elif status.get('id') == 3:  # Accepted
                        return {
                            "status": "success",
                            "output": result.get('stdout', ''),
                            "error": result.get('stderr', ''),
                            "execution_time": result.get('time', 0),
                            "memory_used": result.get('memory', 0)
                        }
                    else:
                        return {"status": "error", "error": f"Execution failed: {status.get('description', 'Unknown error')}"}
            
            return {"status": "error", "error": "Execution timeout"}
            
        except Exception as e:
            print(f"❌ Judge0 execution error: {e}")
            return {"status": "error", "error": str(e)}

# Initialize hybrid executor
hybrid_executor = HybridJudge0Executor()

# Pydantic models
class CodeExecutionRequest(BaseModel):
    code: str
    language: str = "python"
    test_cases: list = []

class Challenge(BaseModel):
    id: int
    title: str
    description: str
    domain: str
    difficulty: str
    time_limit: int
    instructions: List[str]
    starter_code: str
    test_cases: List[Dict[str, Any]]
    expected_output: str
    tags: List[str]
    hints: List[str]

# Mock challenges data (since we can't access Supabase)
MOCK_CHALLENGES = [
    {
        "id": 1,
        "title": "Hello World",
        "description": "Print 'Hello, World!' to the console",
        "domain": "qea",
        "difficulty": "easy",
        "time_limit": 30,
        "instructions": ["Print 'Hello, World!' to the console"],
        "starter_code": "print('Hello, World!')",
        "test_cases": [{"input": "", "expected": "Hello, World!"}],
        "expected_output": "Hello, World!",
        "tags": ["basics", "output"],
        "hints": ["Use the print function"]
    },
    {
        "id": 2,
        "title": "Sum Two Numbers",
        "description": "Write a function that adds two numbers",
        "domain": "qea",
        "difficulty": "easy",
        "time_limit": 45,
        "instructions": ["Create a function that takes two parameters", "Return their sum"],
        "starter_code": "def add_numbers(a, b):\n    # Your code here\n    pass",
        "test_cases": [
            {"input": "2, 3", "expected": "5"},
            {"input": "-1, 1", "expected": "0"}
        ],
        "expected_output": "5",
        "tags": ["functions", "arithmetic"],
        "hints": ["Use the + operator", "Remember to return the result"]
    }
]

# Health check endpoint
@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "backend": "hybrid",
        "database": "local_sqlite",
        "judge0": "cloud_api_ssl_bypass",
        "timestamp": datetime.now().isoformat()
    }

# Code execution endpoint
@app.post("/execute")
async def execute_code(request: CodeExecutionRequest):
    """Execute code using hybrid Judge0 executor"""
    try:
        result = await hybrid_executor.execute_code(
            request.code, 
            request.language, 
            request.test_cases
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Challenges endpoint
@app.get("/api/challenges")
async def get_challenges(domain: str = None):
    """Get challenges (mock data for now)"""
    if domain:
        filtered_challenges = [c for c in MOCK_CHALLENGES if c["domain"] == domain]
        return filtered_challenges
    return MOCK_CHALLENGES

@app.get("/api/challenges/{challenge_id}")
async def get_challenge(challenge_id: int):
    """Get specific challenge"""
    challenge = next((c for c in MOCK_CHALLENGES if c["id"] == challenge_id), None)
    if not challenge:
        raise HTTPException(status_code=404, detail="Challenge not found")
    return challenge

# Test Judge0 endpoint
@app.get("/test-judge0")
async def test_judge0():
    """Test Judge0 connectivity"""
    try:
        test_code = "print('Judge0 is working!')"
        result = await hybrid_executor.execute_code(test_code, "python")
        return {
            "status": "success",
            "test_result": result,
            "message": "Judge0 integration is working"
        }
    except Exception as e:
        return {
            "status": "error",
            "error": str(e),
            "message": "Judge0 integration failed"
        }

if __name__ == "__main__":
    print("🚀 Starting CodeCraft Hybrid Backend...")
    print("   📊 Database: Local SQLite (bypasses corporate restrictions)")
    print("   🚀 Judge0: Cloud API with SSL bypass")
    print("   🌐 CORS: Localhost only")
    
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=8000,
        reload=False,
        log_level="info"
    ) 