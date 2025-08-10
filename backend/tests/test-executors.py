#!/usr/bin/env python3

import asyncio
import sys
import os

# Add the current directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

async def test_executors():
    print("🔧 Testing Executors...\n")
    
    try:
        # Test hybrid executor
        print("1. Testing Hybrid Executor...")
        from services.hybrid_executor import hybrid_executor
        
        print(f"   Judge0 Available: {hybrid_executor.judge0_available}")
        print(f"   Docker Available: {hybrid_executor.docker_available}")
        print(f"   Free Executor Available: {hybrid_executor.free_executor_available}")
        
        # Test free executor
        if hybrid_executor.free_executor_available:
            print("\n2. Testing Free Executor...")
            try:
                result = await hybrid_executor.free_executor.execute_code(
                    "print('Hello from Python')", 
                    "python"
                )
                print(f"   Result: {result}")
            except Exception as e:
                print(f"   Error: {e}")
        
        # Test mock execution
        print("\n3. Testing Mock Execution...")
        try:
            result = await hybrid_executor._mock_execution(
                "print('Hello')", 
                "python"
            )
            print(f"   Result: {result}")
        except Exception as e:
            print(f"   Error: {e}")
        
        # Test full hybrid execution
        print("\n4. Testing Full Hybrid Execution...")
        try:
            result = await hybrid_executor.execute_code(
                "print('Hello, World!')", 
                "python"
            )
            print(f"   Result: {result}")
        except Exception as e:
            print(f"   Error: {e}")
            
    except Exception as e:
        print(f"❌ Test failed: {e}")

if __name__ == "__main__":
    asyncio.run(test_executors()) 