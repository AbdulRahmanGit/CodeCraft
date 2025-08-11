#!/usr/bin/env python3
"""
Simplified CodeCraft Backend for Corporate Environments
This version uses minimal dependencies and works without complex build tools.
"""

import json
import os
import sys
import time
import random
import string
from datetime import datetime
from typing import Dict, Any, List, Optional

# Try to import FastAPI, fallback to basic HTTP server
try:
    from fastapi import FastAPI, HTTPException
    from fastapi.middleware.cors import CORSMiddleware
    from pydantic import BaseModel
    import uvicorn
    FASTAPI_AVAILABLE = True
except ImportError:
    print("⚠️  FastAPI not available, using basic HTTP server")
    FASTAPI_AVAILABLE = False
    from http.server import HTTPServer, BaseHTTPRequestHandler
    import urllib.parse

# Mock data for challenges
MOCK_CHALLENGES = [
    {
        "id": 1,
        "title": "Basic Unit Test",
        "description": "Write a unit test for a simple function",
        "domain": "qea",
        "difficulty": "easy",
        "instructions": ["Create a test function", "Assert expected output"],
        "starter_code": "def add(a, b):\n    return a + b\n\ndef test_add():\n    # Your test here\n    pass",
        "test_cases": [{"input": [2, 3], "expected": 5}],
        "expected_output": "All tests passed",
        "time_limit": 300,
        "points": 100
    },
    {
        "id": 2,
        "title": "Web Element Locators",
        "description": "Practice finding elements using different locator strategies in Selenium WebDriver",
        "domain": "qea",
        "difficulty": "medium",
        "instructions": ["Use different locator strategies (ID, Class, XPath, CSS)", "Create reusable element locators"],
        "starter_code": "// Write your locator code here\nclass LoginPage {\n  // Define locators for username, password, and login button\n}",
        "test_cases": [{"input": "id=username", "expected": "found"}],
        "expected_output": "All elements should be located successfully",
        "time_limit": 600,
        "points": 100
    },
    {
        "id": 3,
        "title": "Todo App Frontend",
        "description": "Build a simple todo application using React",
        "domain": "fullstack",
        "difficulty": "easy",
        "instructions": ["Create a React component for todo list", "Implement add new todo functionality"],
        "starter_code": "// Write your React component here\nfunction TodoApp() {\n  // State management\n  // Add todo function\n}",
        "test_cases": [{"input": "Buy groceries", "expected": "todo added"}],
        "expected_output": "Todo app should work with all CRUD operations",
        "time_limit": 600,
        "points": 100
    }
]

# Mock user progress
MOCK_PROGRESS = {}

# Mock submissions
MOCK_SUBMISSIONS = []

class CodeExecutionRequest(BaseModel):
    code: str
    language: str = "python"
    test_cases: list = []

class OTPRequest(BaseModel):
    email: str
    otp: str = None

class OTPVerificationRequest(BaseModel):
    email: str
    otp: str

def mock_code_execution(code: str, language: str, test_cases: List[Dict]) -> Dict[str, Any]:
    """Mock code execution for corporate environments"""
    print(f"🔧 Mock executing {language} code: {len(code)} characters")
    
    # Simulate execution time
    time.sleep(0.5)
    
    # Simple mock execution for Python
    if language.lower() == "python":
        try:
            # Create a safe execution environment
            local_vars = {}
            exec(code, {"__builtins__": {}}, local_vars)
            
            # Mock test results
            results = []
            for i, test_case in enumerate(test_cases):
                # Simple mock: if code contains "print", consider it successful
                passed = "print" in code.lower() or "return" in code.lower()
                results.append({
                    "test_case": i + 1,
                    "status": "passed" if passed else "failed",
                    "output": "Hello, World!" if passed else "No output",
                    "expected": str(test_case.get("expected", ""))
                })
            
            return {
                "status": "completed",
                "output": "Hello, World!\nAll tests passed!",
                "error": None,
                "execution_time": random.randint(50, 200),
                "memory_used": random.randint(1024, 2048),
                "test_results": results,
                "executor": "mock"
            }
        except Exception as e:
            return {
                "status": "error",
                "output": "",
                "error": str(e),
                "execution_time": 0,
                "memory_used": 0,
                "test_results": [],
                "executor": "mock"
            }
    else:
        # For other languages, return mock success
        return {
            "status": "completed",
            "output": f"Mock {language} execution successful",
            "error": None,
            "execution_time": random.randint(50, 200),
            "memory_used": random.randint(1024, 2048),
            "test_results": [],
            "executor": "mock"
        }

if FASTAPI_AVAILABLE:
    # FastAPI implementation
    app = FastAPI(title="CodeCraft Backend", version="1.0.0")
    
    # CORS middleware
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    
    @app.get("/health")
    async def health_check():
        return {
            "status": "healthy",
            "services": {
                "api": "healthy",
                "mock_executor": "healthy"
            },
            "timestamp": datetime.now().isoformat()
        }
    
    @app.post("/execute")
    async def execute_code(request: CodeExecutionRequest):
        result = mock_code_execution(request.code, request.language, request.test_cases)
        return result
    
    @app.post("/api/otp/send")
    async def send_otp(request: OTPRequest):
        otp = ''.join(random.choices(string.digits, k=6))
        return {
            "message": "OTP sent successfully (mock)",
            "otp": otp  # For development
        }
    
    @app.post("/api/otp/verify")
    async def verify_otp(request: OTPVerificationRequest):
        if len(request.otp) == 6 and request.otp.isdigit():
            return {
                "message": "OTP verified successfully",
                "user": {
                    "email": request.email,
                    "name": request.email.split('@')[0],
                    "role": "student"
                }
            }
        else:
            raise HTTPException(status_code=400, detail="Invalid OTP")
    
    @app.get("/api/challenges")
    async def get_challenges(domain: str = None):
        challenges = MOCK_CHALLENGES
        if domain:
            challenges = [c for c in challenges if c["domain"] == domain]
        
        return {
            "success": True,
            "data": challenges
        }
    
    @app.get("/api/challenges/{challenge_id}")
    async def get_challenge(challenge_id: int):
        challenge = next((c for c in MOCK_CHALLENGES if c["id"] == challenge_id), None)
        if not challenge:
            raise HTTPException(status_code=404, detail="Challenge not found")
        
        return {
            "success": True,
            "data": challenge
        }
    
    @app.post("/api/submissions")
    async def create_submission(request: Dict[str, Any]):
        # Mock submission processing
        result = mock_code_execution(
            request.get("code", ""),
            request.get("language", "python"),
            request.get("test_cases", [])
        )
        
        # Calculate assessment result
        test_results = result.get("test_results", [])
        passed_tests = len([r for r in test_results if r.get("status") == "passed"])
        total_tests = len(test_results)
        average_score = (passed_tests / total_tests * 100) if total_tests > 0 else 0
        
        assessment_result = {
            "results": test_results,
            "totalScore": passed_tests * 100,
            "averageScore": average_score,
            "passedTests": passed_tests,
            "totalTests": total_tests,
            "executionTime": result.get("execution_time", 0),
            "memoryUsed": result.get("memory_used", 0)
        }
        
        return {
            "success": True,
            "data": assessment_result
        }
    
    @app.get("/api/progress")
    async def get_progress(user_id: int = None):
        return {
            "success": True,
            "data": MOCK_PROGRESS.get(str(user_id), [])
        }
    
    @app.post("/api/progress")
    async def update_progress(request: Dict[str, Any]):
        user_id = str(request.get("user_id"))
        if user_id not in MOCK_PROGRESS:
            MOCK_PROGRESS[user_id] = []
        
        MOCK_PROGRESS[user_id].append(request)
        return {
            "success": True,
            "data": request
        }

else:
    # Basic HTTP server implementation
    class CodeCraftHandler(BaseHTTPRequestHandler):
        def do_GET(self):
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            
            if self.path == '/health':
                response = {
                    "status": "healthy",
                    "services": {"api": "healthy", "mock_executor": "healthy"},
                    "timestamp": datetime.now().isoformat()
                }
            elif self.path.startswith('/api/challenges'):
                response = {"success": True, "data": MOCK_CHALLENGES}
            else:
                response = {"error": "Not found"}
            
            self.wfile.write(json.dumps(response).encode())
        
        def do_POST(self):
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            data = json.loads(post_data.decode('utf-8'))
            
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            
            if self.path == '/execute':
                result = mock_code_execution(
                    data.get("code", ""),
                    data.get("language", "python"),
                    data.get("test_cases", ["print('Hello, World!')"])
                )
                response = result
            elif self.path == '/api/otp/send':
                otp = ''.join(random.choices(string.digits, k=6))
                response = {"message": "OTP sent successfully (mock)", "otp": otp}
            elif self.path == '/api/otp/verify':
                response = {
                    "message": "OTP verified successfully",
                    "user": {
                        "email": data.get("email"),
                        "name": data.get("email", "").split('@')[0],
                        "role": "student"
                    }
                }
            else:
                response = {"error": "Not found"}
            
            self.wfile.write(json.dumps(response).encode())
        
        def do_OPTIONS(self):
            self.send_response(200)
            self.send_header('Access-Control-Allow-Origin', '*')
            self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
            self.send_header('Access-Control-Allow-Headers', 'Content-Type')
            self.end_headers()

if __name__ == "__main__":
    port = int(os.getenv("PORT", 8000))
    host = os.getenv("HOST", "127.0.0.1")
    
    print(f"🚀 Starting CodeCraft Backend on {host}:{port}")
    print(f"📦 FastAPI Available: {FASTAPI_AVAILABLE}")
    
    if FASTAPI_AVAILABLE:
        import uvicorn
        uvicorn.run(app, host=host, port=port, reload=False)
    else:
        server = HTTPServer((host, port), CodeCraftHandler)
        print(f"🌐 Basic HTTP server running on http://{host}:{port}")
        print("⚠️  Using basic HTTP server - some features may be limited")
        server.serve_forever() 