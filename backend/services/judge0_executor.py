import aiohttp
import asyncio
import json
from typing import Dict, Any, List, Optional
from datetime import datetime

class Judge0Executor:
    def __init__(self):
        # Try cloud Judge0 first, fallback to local
        import os
        self.api_key = os.getenv('JUDGE0_API_KEY') or "939a42ba59msh5ad14e827dfa148p12ccd7jsn4a41d87e7009"
        self.base_url = os.getenv('JUDGE0_URL') or "https://judge0-ce.p.rapidapi.com"
        self.timeout = 30
        
        # Check if we're using cloud Judge0
        self.is_cloud = (self.base_url and 'rapidapi.com' in self.base_url) or self.api_key is not None
        
        # Judge0 language IDs - Updated with more languages
        self.language_mapping = {
            'python': 71,      # Python 3.8
            'python3': 71,     # Python 3.8
            'javascript': 63,  # JavaScript (Node.js)
            'js': 63,          # JavaScript (Node.js)
            'node': 63,        # JavaScript (Node.js)
            'java': 62,        # Java 13
            'cpp': 54,         # C++17
            'c++': 54,         # C++17
            'c': 50,           # C (GCC 9.2.0)
            'csharp': 51,      # C# (Mono 6.6.0.161)
            'c#': 51,          # C# (Mono 6.6.0.161)
            'go': 60,          # Go (1.13.5)
            'rust': 73,        # Rust (1.40.0)
            'php': 68,         # PHP (7.4.1)
            'ruby': 72,        # Ruby (2.7.0)
            'swift': 83,       # Swift (5.2.3)
            'kotlin': 78,      # Kotlin (1.3.70)
            'scala': 81,       # Scala (2.13.2)
            'r': 80,           # R (4.0.0)
            'dart': 87,        # Dart (2.7.2)
            'elixir': 57,      # Elixir (1.9.4)
            'erlang': 58,      # Erlang (OTP 22.2)
            'clojure': 86,     # Clojure (1.10.1)
            'haskell': 61,     # Haskell (GHC 8.8.1)
            'typescript': 74,  # TypeScript (3.7.4)
            'ts': 74,          # TypeScript (3.7.4)
        }
        
        print(f"🔧 Judge0 Executor initialized:")
        print(f"   Cloud Mode: {'✅ Yes' if self.is_cloud else '❌ No'}")
        print(f"   API Key: {'✅ Set' if self.api_key else '❌ Not set'}")
        print(f"   Base URL: {self.base_url}")
    
    async def execute_code(self, code: str, language: str, test_cases: Optional[List[Dict[str, Any]]] = None) -> Dict[str, Any]:
        """
        Execute code using Judge0 API
        """
        execution_id = f"judge0_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
        
        try:
            # Get language ID
            language_id = self.language_mapping.get(language.lower())
            if not language_id:
                return {
                    "status": "error",
                    "error": f"Unsupported language: {language}. Supported: {list(self.language_mapping.keys())}",
                    "execution_time": 0
                }
            
            # Prepare input for test cases
            stdin = ""
            if test_cases:
                stdin = "\n".join([str(test.get('input', '')) for test in test_cases])
            
            print(f"🚀 Judge0 executing {language} code (ID: {language_id})")
            print(f"   Code length: {len(code)} characters")
            print(f"   Test cases: {len(test_cases) if test_cases else 0}")
            
            # Submit code to Judge0
            submission = await self._submit_code(code, language_id, stdin)
            if not submission:
                return {
                    "status": "error",
                    "error": "Failed to submit code to Judge0",
                    "execution_time": 0
                }
            
            # Wait for results
            result = await self._get_results(submission['token'])
            if not result:
                return {
                    "status": "error",
                    "error": "Failed to get execution results",
                    "execution_time": 0
                }
            
            # Process results
            return self._process_results(result, test_cases)
            
        except Exception as e:
            print(f"❌ Judge0 execution error: {e}")
            error_message = str(e)
            if "API key" in error_message.lower() or "not configured" in error_message.lower():
                error_message = "Judge0 API key not configured. Please set JUDGE0_API_KEY environment variable."
            elif "401" in error_message or "unauthorized" in error_message.lower():
                error_message = "Judge0 API key is invalid or expired. Please check your API key."
            elif "429" in error_message or "rate limit" in error_message.lower():
                error_message = "Judge0 rate limit exceeded. Please try again later."
            
            return {
                "status": "error",
                "error": error_message,
                "execution_time": 0
            }
    
    async def _submit_code(self, code: str, language_id: int, stdin: str = "") -> Optional[Dict[str, Any]]:
        """
        Submit code to Judge0
        """
        try:
            # Create SSL context to handle certificate issues
            import ssl
            ssl_context = ssl.create_default_context()
            ssl_context.check_hostname = False
            ssl_context.verify_mode = ssl.CERT_NONE
            
            connector = aiohttp.TCPConnector(ssl=ssl_context)
            
            async with aiohttp.ClientSession(connector=connector) as session:
                payload = {
                    "source_code": code,
                    "language_id": language_id,
                    "stdin": stdin,
                    "cpu_time_limit": 5,  # 5 seconds
                    "memory_limit": 512000,  # 512MB
                    "enable_network": False
                }
                
                # Prepare headers based on cloud or local
                headers = {
                    "Content-Type": "application/json"
                }
                
                if self.is_cloud and self.api_key:
                    headers.update({
                        "X-RapidAPI-Key": self.api_key,
                        "X-RapidAPI-Host": "judge0-ce.p.rapidapi.com"
                    })
                
                print(f"📤 Submitting to Judge0: {self.base_url}/submissions")
                
                async with session.post(
                    f"{self.base_url}/submissions",
                    json=payload,
                    headers=headers,
                    timeout=aiohttp.ClientTimeout(total=10)
                ) as response:
                    if response.status == 201:
                        result = await response.json()
                        print(f"✅ Code submitted successfully. Token: {result.get('token', 'N/A')}")
                        return result
                    else:
                        error_text = await response.text()
                        print(f"❌ Judge0 submission failed: {response.status} - {error_text}")
                        return None
                        
        except Exception as e:
            print(f"❌ Judge0 submission error: {e}")
            return None
    
    async def _get_results(self, token: str) -> Optional[Dict[str, Any]]:
        """
        Get execution results from Judge0
        """
        try:
            # Create SSL context to handle certificate issues
            import ssl
            ssl_context = ssl.create_default_context()
            ssl_context.check_hostname = False
            ssl_context.verify_mode = ssl.CERT_NONE
            
            connector = aiohttp.TCPConnector(ssl=ssl_context)
            
            async with aiohttp.ClientSession(connector=connector) as session:
                # Prepare headers based on cloud or local
                headers = {}
                if self.is_cloud and self.api_key:
                    headers.update({
                        "X-RapidAPI-Key": self.api_key,
                        "X-RapidAPI-Host": "judge0-ce.p.rapidapi.com"
                    })
                
                # Poll for results
                for attempt in range(30):  # Max 30 attempts
                    async with session.get(
                        f"{self.base_url}/submissions/{token}",
                        headers=headers,
                        timeout=aiohttp.ClientTimeout(total=5)
                    ) as response:
                        if response.status == 200:
                            result = await response.json()
                            status_id = result.get('status', {}).get('id', 0)
                            
                            print(f"📊 Judge0 status: {status_id} - {result.get('status', {}).get('description', 'Unknown')}")
                            
                            # Check if execution is complete
                            if status_id in [1, 2]:  # In Queue, Processing
                                await asyncio.sleep(1)
                                continue
                            else:
                                print(f"✅ Judge0 execution completed")
                                return result
                        else:
                            error_text = await response.text()
                            print(f"❌ Judge0 get results failed: {response.status} - {error_text}")
                            return None
                
                print("❌ Judge0 execution timed out")
                return None
                
        except Exception as e:
            print(f"❌ Judge0 get results error: {e}")
            return None
    
    def _process_results(self, result: Dict[str, Any], test_cases: Optional[List[Dict[str, Any]]] = None) -> Dict[str, Any]:
        """
        Process Judge0 results into our format
        """
        status_id = result.get('status', {}).get('id', 0)
        status_description = result.get('status', {}).get('description', 'Unknown')
        
        # Map Judge0 status to our status
        if status_id == 3:  # Accepted
            status = "completed"
        elif status_id in [4, 5]:  # Wrong Answer, Time Limit Exceeded
            status = "error"
        elif status_id == 6:  # Compilation Error
            status = "error"
        else:
            status = "error"
        
        # Get output and error
        stdout = result.get('stdout', '')
        stderr = result.get('stderr', '')
        compile_output = result.get('compile_output', '')
        
        # Combine error messages
        error_message = ""
        if stderr:
            error_message += f"Runtime Error: {stderr}\n"
        if compile_output:
            error_message += f"Compilation Error: {compile_output}\n"
        
        # Calculate execution time
        execution_time = result.get('time', 0)
        if not execution_time:
            execution_time = result.get('cpu_time', 0)
        
        # Process test results
        test_results = []
        if test_cases and stdout:
            output_lines = stdout.strip().split('\n')
            for i, test_case in enumerate(test_cases):
                expected = test_case.get('expected', '')
                actual = output_lines[i] if i < len(output_lines) else ""
                
                test_results.append({
                    "test_case": i + 1,
                    "status": "passed" if actual.strip() == expected.strip() else "failed",
                    "output": actual,
                    "expected": expected
                })
        
        return {
            "status": status,
            "output": stdout if status == "completed" else None,
            "error": error_message if error_message else None,
            "execution_time": execution_time,
            "memory_used": result.get('memory', 0),
            "test_results": test_results,
            "executor": "judge0"
        }
    
    async def health_check(self) -> bool:
        """
        Check if Judge0 is available
        """
        try:
            async with aiohttp.ClientSession() as session:
                # Prepare headers based on cloud or local
                headers = {}
                if self.is_cloud and self.api_key:
                    headers.update({
                        "X-RapidAPI-Key": self.api_key,
                        "X-RapidAPI-Host": "judge0-ce.p.rapidapi.com"
                    })
                
                async with session.get(
                    f"{self.base_url}/languages",
                    headers=headers,
                    timeout=aiohttp.ClientTimeout(total=5)
                ) as response:
                    return response.status == 200
        except:
            return False

# Global executor instance
judge0_executor = Judge0Executor() 