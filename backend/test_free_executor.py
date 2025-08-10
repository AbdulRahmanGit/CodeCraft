#!/usr/bin/env python3
"""
Test script for the Free Code Executor
Tests Python and JavaScript execution
"""

import asyncio
import sys
import os

# Add the current directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from services.free_executor import free_executor

async def test_free_executor():
    """Test the free executor with different languages"""
    
    print("🧪 Testing Free Code Executor")
    print("=" * 50)
    
    # Test Python
    print("\n🐍 Testing Python...")
    python_code = '''
print("Hello from Python!")
print("Testing basic arithmetic:")
print(f"2 + 2 = {2 + 2}")
print(f"10 * 5 = {10 * 5}")

# Test a simple function
def greet(name):
    return f"Hello, {name}!"

print(greet("CodeCraft"))
'''
    
    result = await free_executor.execute_code(python_code, "python")
    print(f"✅ Python Result: {result['status']}")
    if result['status'] == 'completed':
        print(f"Output: {result['output']}")
        print(f"Execution Time: {result['execution_time']:.3f}s")
    else:
        print(f"Error: {result['error']}")
    
    # Test JavaScript
    print("\n🟨 Testing JavaScript...")
    javascript_code = '''
console.log("Hello from JavaScript!");
console.log("Testing basic arithmetic:");
console.log(`2 + 2 = ${2 + 2}`);
console.log(`10 * 5 = ${10 * 5}`);

// Test a simple function
function greet(name) {
    return `Hello, ${name}!`;
}

console.log(greet("CodeCraft"));
'''
    
    result = await free_executor.execute_code(javascript_code, "javascript")
    print(f"✅ JavaScript Result: {result['status']}")
    if result['status'] == 'completed':
        print(f"Output: {result['output']}")
        print(f"Execution Time: {result['execution_time']:.3f}s")
    else:
        print(f"Error: {result['error']}")
    
    # Test with test cases
    print("\n🧪 Testing with Test Cases...")
    test_cases = [
        {"input": "5", "expected": "120"},
        {"input": "3", "expected": "6"}
    ]
    
    factorial_code = '''
def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

n = int(input())
print(factorial(n))
'''
    
    result = await free_executor.execute_code(factorial_code, "python", test_cases)
    print(f"✅ Test Cases Result: {result['status']}")
    if result['status'] == 'completed':
        print(f"Output: {result['output']}")
        print(f"Test Results: {result['test_results']}")
    else:
        print(f"Error: {result['error']}")
    
    print("\n" + "=" * 50)
    print("🏁 Free Executor Test Complete")

if __name__ == "__main__":
    asyncio.run(test_free_executor()) 