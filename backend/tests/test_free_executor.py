#!/usr/bin/env python3
"""
Test script for the Free Code Executor
"""

import asyncio
import sys
import os

# Add the current directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from services.free_executor import free_executor

async def test_free_executor():
    print("🧪 Testing Free Code Executor")
    print("=" * 50)
    
    # Test Python
    print("\n🐍 Testing Python...")
    python_code = 'print("Hello from Python!")'
    result = await free_executor.execute_code(python_code, "python")
    print(f"   Status: {result['status']}")
    print(f"   Output: {result.get('output', 'N/A')}")
    print(f"   Error: {result.get('error', 'N/A')}")
    print(f"   Execution Time: {result.get('execution_time', 0):.2f}s")
    
    # Test JavaScript
    print("\n🟨 Testing JavaScript...")
    js_code = 'console.log("Hello from JavaScript!");'
    result = await free_executor.execute_code(js_code, "javascript")
    print(f"   Status: {result['status']}")
    print(f"   Output: {result.get('output', 'N/A')}")
    print(f"   Error: {result.get('error', 'N/A')}")
    print(f"   Execution Time: {result.get('execution_time', 0):.2f}s")
    
    # Test with test cases
    print("\n🧪 Testing with test cases...")
    test_cases = [
        {"input": "5", "expected": "25"},
        {"input": "10", "expected": "100"}
    ]
    
    python_with_tests = '''
x = int(input())
print(x * x)
'''
    result = await free_executor.execute_code(python_with_tests, "python", test_cases)
    print(f"   Status: {result['status']}")
    print(f"   Output: {result.get('output', 'N/A')}")
    print(f"   Test Results: {result.get('test_results', [])}")
    
    print("\n" + "=" * 50)
    print("✅ Free Executor Test Complete")

if __name__ == "__main__":
    asyncio.run(test_free_executor()) 