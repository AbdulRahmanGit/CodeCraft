#!/usr/bin/env python3
"""
Test script to verify multi-language support across all executors
"""

import asyncio
import sys
import os

# Add the current directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# Import the hybrid executor
try:
    from services.hybrid_executor import hybrid_executor
except ImportError as e:
    print(f"❌ Import error: {e}")
    print("Make sure you're running this from the backend directory")
    sys.exit(1)

# Test cases for different languages
TEST_CASES = {
    'python': {
        'code': 'print("Hello from Python!")',
        'expected': 'Hello from Python!'
    },
    'javascript': {
        'code': 'console.log("Hello from JavaScript!");',
        'expected': 'Hello from JavaScript!'
    },
    'typescript': {
        'code': 'console.log("Hello from TypeScript!");',
        'expected': 'Hello from TypeScript!'
    },
    'java': {
        'code': '''
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello from Java!");
    }
}''',
        'expected': 'Hello from Java!'
    },
    'cpp': {
        'code': '''
#include <iostream>
int main() {
    std::cout << "Hello from C++!" << std::endl;
    return 0;
}''',
        'expected': 'Hello from C++!'
    },
    'csharp': {
        'code': '''
using System;
class Program {
    static void Main() {
        Console.WriteLine("Hello from C#!");
    }
}''',
        'expected': 'Hello from C#!'
    },
    'go': {
        'code': '''
package main
import "fmt"
func main() {
    fmt.Println("Hello from Go!")
}''',
        'expected': 'Hello from Go!'
    },
    'rust': {
        'code': '''
fn main() {
    println!("Hello from Rust!");
}''',
        'expected': 'Hello from Rust!'
    }
}

async def test_language(language: str, test_case: dict):
    """Test a specific language"""
    print(f"\n🧪 Testing {language.upper()}...")
    print(f"   Code: {test_case['code'][:50]}...")
    
    try:
        result = await hybrid_executor.execute_code(
            code=test_case['code'],
            language=language,
            test_cases=[]
        )
        
        print(f"   Status: {result.get('status', 'unknown')}")
        print(f"   Executor: {result.get('executor', 'unknown')}")
        print(f"   Execution Time: {result.get('execution_time', 0):.2f}s")
        
        if result.get('status') == 'completed':
            output = result.get('output', '').strip()
            expected = test_case['expected'].strip()
            
            if expected in output:
                print(f"   ✅ SUCCESS: Output matches expected")
                print(f"   Output: {output}")
            else:
                print(f"   ⚠️  PARTIAL: Output doesn't match expected")
                print(f"   Expected: {expected}")
                print(f"   Got: {output}")
        else:
            error = result.get('error', 'Unknown error')
            print(f"   ❌ FAILED: {error}")
            
    except Exception as e:
        print(f"   ❌ EXCEPTION: {str(e)}")

async def main():
    """Main test function"""
    print("🚀 Starting Multi-Language Support Test")
    print("=" * 50)
    
    # Test each language
    for language, test_case in TEST_CASES.items():
        await test_language(language, test_case)
    
    print("\n" + "=" * 50)
    print("🏁 Multi-Language Support Test Complete")

if __name__ == "__main__":
    asyncio.run(main()) 