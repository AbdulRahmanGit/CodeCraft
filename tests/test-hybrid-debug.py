#!/usr/bin/env python3
"""
Debug Hybrid Executor - See why Judge0 is not being used
"""

import asyncio
import sys
import os

# Add the backend directory to the path
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from dotenv import load_dotenv
load_dotenv('backend/.env')

from services.hybrid_executor import hybrid_executor

async def debug_hybrid():
    print("🔍 Debugging Hybrid Executor\n")
    
    # Test 1: Check executor availability
    print("1. Checking executor availability...")
    print(f"   Judge0 available: {hybrid_executor.judge0_available}")
    print(f"   Judge0 executor: {hybrid_executor.judge0_executor is not None}")
    print(f"   Free executor available: {hybrid_executor.free_executor_available}")
    print(f"   Free executor: {hybrid_executor.free_executor is not None}")
    
    # Test 2: Check Judge0 health
    print("\n2. Testing Judge0 health...")
    try:
        is_healthy = await hybrid_executor.judge0_executor.health_check()
        print(f"   Judge0 health: {'✅ Healthy' if is_healthy else '❌ Not healthy'}")
    except Exception as e:
        print(f"   Judge0 health check failed: {e}")
    
    # Test 3: Execute code and see what happens
    print("\n3. Testing code execution...")
    test_code = 'print("Hello from Hybrid!")'
    
    try:
        result = await hybrid_executor.execute_code(
            code=test_code,
            language='python',
            test_cases=[]
        )
        
        print(f"   Final result:")
        print(f"     Status: {result.get('status', 'unknown')}")
        print(f"     Output: {result.get('output', 'No output')}")
        print(f"     Error: {result.get('error', 'No error')}")
        print(f"     Executor: {result.get('executor', 'unknown')}")
        
    except Exception as e:
        print(f"   Execution failed: {e}")

if __name__ == "__main__":
    asyncio.run(debug_hybrid()) 