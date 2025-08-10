#!/usr/bin/env python3
"""
Direct Judge0 Test - Bypass Hybrid Executor
"""

import asyncio
import sys
import os

# Add the backend directory to the path
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from dotenv import load_dotenv
load_dotenv('backend/.env')

from services.judge0_executor import judge0_executor

async def test_judge0_direct():
    print("🧪 Testing Judge0 Directly (Bypassing Hybrid Executor)\n")
    
    # Test 1: Check Judge0 health
    print("1. Testing Judge0 health...")
    try:
        is_healthy = await judge0_executor.health_check()
        print(f"   Health check: {'✅ Healthy' if is_healthy else '❌ Not healthy'}")
    except Exception as e:
        print(f"   Health check failed: {e}")
        return
    
    # Test 2: Execute simple Python code
    print("\n2. Testing code execution...")
    test_code = 'print("Hello from Judge0!")'
    
    try:
        result = await judge0_executor.execute_code(
            code=test_code,
            language='python',
            test_cases=[]
        )
        
        print(f"   Status: {result.get('status', 'unknown')}")
        print(f"   Output: {result.get('output', 'No output')}")
        print(f"   Error: {result.get('error', 'No error')}")
        print(f"   Execution time: {result.get('execution_time', 0)}")
        print(f"   Memory used: {result.get('memory_used', 0)}")
        print(f"   Executor: {result.get('executor', 'unknown')}")
        
        if result.get('status') == 'completed':
            print("✅ Judge0 execution successful!")
        else:
            print("❌ Judge0 execution failed")
            
    except Exception as e:
        print(f"   Execution failed: {e}")

if __name__ == "__main__":
    asyncio.run(test_judge0_direct()) 