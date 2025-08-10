#!/usr/bin/env python3
"""
Test script for Judge0 only execution
Tests multiple languages using Judge0 cloud
"""

import asyncio
import sys
import os

# Add the current directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from services.judge0_executor import judge0_executor

async def test_judge0_only():
    """Test Judge0 with different languages"""
    
    print("🧪 Testing Judge0 Only Execution")
    print("=" * 50)
    
    # Test cases for different languages
    test_cases = [
        {
            "name": "Python",
            "language": "python",
            "code": '''print("Hello from Python!")
print("Testing basic arithmetic:")
print(f"2 + 2 = {2 + 2}")
print(f"10 * 5 = {10 * 5}")

# Test a simple function
def greet(name):
    return f"Hello, {name}!"

print(greet("CodeCraft"))'''
        },
        {
            "name": "JavaScript",
            "language": "javascript",
            "code": '''console.log("Hello from JavaScript!");
console.log("Testing basic arithmetic:");
console.log(`2 + 2 = ${2 + 2}`);
console.log(`10 * 5 = ${10 * 5}`);

// Test a simple function
function greet(name) {
    return `Hello, ${name}!`;
}

console.log(greet("CodeCraft"));'''
        },
        {
            "name": "Java",
            "language": "java",
                "code": '''public class Main {
        public static void main(String[] args) {
            System.out.println("Hello from Java!");
            System.out.println("Testing basic arithmetic:");
            System.out.println("2 + 2 = " + (2 + 2));
            System.out.println("10 * 5 = " + (10 * 5));
            
            // Test a simple function
            String result = greet("CodeCraft");
            System.out.println(result);
        }
        
        public static String greet(String name) {
            return "Hello, " + name + "!";
        }
}'''
        },
        {
            "name": "C++",
            "language": "cpp",
            "code": '''#include <iostream>
#include <string>

std::string greet(const std::string& name) {
    return "Hello, " + name + "!";
}

int main() {
    std::cout << "Hello from C++!" << std::endl;
    std::cout << "Testing basic arithmetic:" << std::endl;
    std::cout << "2 + 2 = " << (2 + 2) << std::endl;
    std::cout << "10 * 5 = " << (10 * 5) << std::endl;
    
    // Test a simple function
    std::string result = greet("CodeCraft");
    std::cout << result << std::endl;
    
    return 0;
}'''
        },
        {
            "name": "C#",
            "language": "csharp",
            "code": '''using System;

class Program {
    static string Greet(string name) {
        return "Hello, " + name + "!";
    }
    
    static void Main() {
        Console.WriteLine("Hello from C#!");
        Console.WriteLine("Testing basic arithmetic:");
        Console.WriteLine("2 + 2 = " + (2 + 2));
        Console.WriteLine("10 * 5 = " + (10 * 5));
        
        // Test a simple function
        string result = Greet("CodeCraft");
        Console.WriteLine(result);
    }
}'''
        },
        {
            "name": "Go",
            "language": "go",
            "code": '''package main

import "fmt"

func greet(name string) string {
    return "Hello, " + name + "!"
}

func main() {
    fmt.Println("Hello from Go!")
    fmt.Println("Testing basic arithmetic:")
    fmt.Printf("2 + 2 = %d\\n", 2+2)
    fmt.Printf("10 * 5 = %d\\n", 10*5)
    
    // Test a simple function
    result := greet("CodeCraft")
    fmt.Println(result)
}'''
        },
        {
            "name": "Rust",
            "language": "rust",
            "code": '''fn greet(name: &str) -> String {
    format!("Hello, {}!", name)
}

fn main() {
    println!("Hello from Rust!");
    println!("Testing basic arithmetic:");
    println!("2 + 2 = {}", 2 + 2);
    println!("10 * 5 = {}", 10 * 5);
    
    // Test a simple function
    let result = greet("CodeCraft");
    println!("{}", result);
}'''
        },
        {
            "name": "TypeScript",
            "language": "typescript",
            "code": '''function greet(name: string): string {
    return `Hello, ${name}!`;
}

console.log("Hello from TypeScript!");
console.log("Testing basic arithmetic:");
console.log(`2 + 2 = ${2 + 2}`);
console.log(`10 * 5 = ${10 * 5}`);

// Test a simple function
const result = greet("CodeCraft");
console.log(result);'''
        }
    ]
    
    for test_case in test_cases:
        print(f"\n🧪 Testing {test_case['name']}...")
        print(f"   Code length: {len(test_case['code'])} characters")
        
        try:
            result = await judge0_executor.execute_code(
                test_case['code'], 
                test_case['language']
            )
            
            print(f"✅ {test_case['name']} Result: {result['status']}")
            if result['status'] == 'completed':
                print(f"Output: {result['output']}")
                print(f"Execution Time: {result['execution_time']:.3f}s")
                print(f"Memory Used: {result.get('memory_used', 0)} KB")
            else:
                print(f"Error: {result['error']}")
                
        except Exception as e:
            print(f"❌ {test_case['name']} Exception: {e}")
    
    print("\n" + "=" * 50)
    print("🏁 Judge0 Only Test Complete")

if __name__ == "__main__":
    asyncio.run(test_judge0_only()) 