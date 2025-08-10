#!/usr/bin/env python3

import asyncio
import sys
import os

# Add the current directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

async def debug_executors():
    print("🔍 Debugging Executor Issues...\n")
    
    try:
        # Test 1: Check hybrid executor initialization
        print("1. Testing Hybrid Executor Initialization...")
        from services.hybrid_executor import hybrid_executor
        
        print(f"   Judge0 Available: {hybrid_executor.judge0_available}")
        print(f"   Docker Available: {hybrid_executor.docker_available}")
        print(f"   Free Executor Available: {hybrid_executor.free_executor_available}")
        
        # Test 2: Check Judge0 executor
        if hybrid_executor.judge0_available:
            print("\n2. Testing Judge0 Executor...")
            try:
                health = await hybrid_executor.judge0_executor.health_check()
                print(f"   Health Check: {health}")
                
                # Test actual execution
                result = await hybrid_executor.judge0_executor.execute_code(
                    'print("Hello from Judge0")', 
                    'python'
                )
                print(f"   Execution Result: {result}")
            except Exception as e:
                print(f"   ❌ Judge0 Error: {e}")
        else:
            print("\n2. Judge0 not available")
        
        # Test 3: Check Free Executor
        if hybrid_executor.free_executor_available:
            print("\n3. Testing Free Executor...")
            try:
                result = await hybrid_executor.free_executor.execute_code(
                    'print("Hello from Free Executor")', 
                    'python'
                )
                print(f"   Execution Result: {result}")
            except Exception as e:
                print(f"   ❌ Free Executor Error: {e}")
        else:
            print("\n3. Free Executor not available")
        
        # Test 4: Test full hybrid execution
        print("\n4. Testing Full Hybrid Execution...")
        try:
            result = await hybrid_executor.execute_code(
                'print("Hello from Hybrid")', 
                'python'
            )
            print(f"   Final Result: {result}")
            print(f"   Executor Used: {result.get('executor', 'unknown')}")
        except Exception as e:
            print(f"   ❌ Hybrid Execution Error: {e}")
            
    except Exception as e:
        print(f"❌ Debug failed: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(debug_executors()) 