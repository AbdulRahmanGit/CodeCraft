import fetch from 'node-fetch'

const JUDGE0_URL = 'https://judge0-ce.p.rapidapi.com'
const API_KEY = process.env.JUDGE0_API_KEY || 'your_api_key_here'

async function demonstrateJudge0Workflow() {
  console.log('🎯 Demonstrating Judge0 Workflow\n')
  
  if (!API_KEY || API_KEY === 'your_api_key_here') {
    console.log('❌ Please set JUDGE0_API_KEY environment variable first')
    return
  }
  
  // Example 1: Python Code (Interpreted - No Compilation Needed)
  console.log('1️⃣ Python Example (Interpreted Language)')
  await testPythonCode()
  
  console.log('\n' + '='.repeat(50) + '\n')
  
  // Example 2: C++ Code (Compiled Language)
  console.log('2️⃣ C++ Example (Compiled Language)')
  await testCppCode()
  
  console.log('\n' + '='.repeat(50) + '\n')
  
  // Example 3: Java Code (Compiled Language)
  console.log('3️⃣ Java Example (Compiled Language)')
  await testJavaCode()
}

async function testPythonCode() {
  const pythonCode = `def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n-1)

n = int(input())
print(factorial(n))`

  const testCases = [
    { input: "5", expected: "120" },
    { input: "0", expected: "1" },
    { input: "3", expected: "6" }
  ]
  
  console.log('📝 Code:')
  console.log(pythonCode)
  console.log('\n🧪 Test Cases:')
  testCases.forEach((tc, i) => {
    console.log(`   Test ${i+1}: Input="${tc.input}" → Expected="${tc.expected}"`)
  })
  
  // Execute each test case
  for (let i = 0; i < testCases.length; i++) {
    const testCase = testCases[i]
    console.log(`\n🔍 Running Test ${i+1}...`)
    
    try {
      const result = await executeWithJudge0(pythonCode, 'python', testCase.input)
      
      if (result.status === 'completed') {
        const output = result.output.trim()
        const passed = output === testCase.expected
        console.log(`   ✅ Output: "${output}"`)
        console.log(`   ${passed ? '✅ PASSED' : '❌ FAILED'}`)
        console.log(`   ⏱️  Time: ${result.execution_time}ms`)
      } else {
        console.log(`   ❌ Error: ${result.error}`)
      }
    } catch (error) {
      console.log(`   ❌ Execution failed: ${error.message}`)
    }
  }
}

async function testCppCode() {
  const cppCode = `#include <iostream>
using namespace std;

int factorial(int n) {
    if (n <= 1) return 1;
    return n * factorial(n-1);
}

int main() {
    int n;
    cin >> n;
    cout << factorial(n) << endl;
    return 0;
}`

  const testCases = [
    { input: "5", expected: "120" },
    { input: "0", expected: "1" }
  ]
  
  console.log('📝 Code:')
  console.log(cppCode)
  console.log('\n🧪 Test Cases:')
  testCases.forEach((tc, i) => {
    console.log(`   Test ${i+1}: Input="${tc.input}" → Expected="${tc.expected}"`)
  })
  
  // Execute each test case
  for (let i = 0; i < testCases.length; i++) {
    const testCase = testCases[i]
    console.log(`\n🔍 Running Test ${i+1}...`)
    
    try {
      const result = await executeWithJudge0(cppCode, 'cpp', testCase.input)
      
      if (result.status === 'completed') {
        const output = result.output.trim()
        const passed = output === testCase.expected
        console.log(`   ✅ Output: "${output}"`)
        console.log(`   ${passed ? '✅ PASSED' : '❌ FAILED'}`)
        console.log(`   ⏱️  Time: ${result.execution_time}ms`)
      } else {
        console.log(`   ❌ Error: ${result.error}`)
      }
    } catch (error) {
      console.log(`   ❌ Execution failed: ${error.message}`)
    }
  }
}

async function testJavaCode() {
  const javaCode = `import java.util.Scanner;

public class Main {
    public static int factorial(int n) {
        if (n <= 1) return 1;
        return n * factorial(n-1);
    }
    
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        System.out.println(factorial(n));
        scanner.close();
    }
}`

  const testCases = [
    { input: "5", expected: "120" },
    { input: "0", expected: "1" }
  ]
  
  console.log('📝 Code:')
  console.log(javaCode)
  console.log('\n🧪 Test Cases:')
  testCases.forEach((tc, i) => {
    console.log(`   Test ${i+1}: Input="${tc.input}" → Expected="${tc.expected}"`)
  })
  
  // Execute each test case
  for (let i = 0; i < testCases.length; i++) {
    const testCase = testCases[i]
    console.log(`\n🔍 Running Test ${i+1}...`)
    
    try {
      const result = await executeWithJudge0(javaCode, 'java', testCase.input)
      
      if (result.status === 'completed') {
        const output = result.output.trim()
        const passed = output === testCase.expected
        console.log(`   ✅ Output: "${output}"`)
        console.log(`   ${passed ? '✅ PASSED' : '❌ FAILED'}`)
        console.log(`   ⏱️  Time: ${result.execution_time}ms`)
      } else {
        console.log(`   ❌ Error: ${result.error}`)
      }
    } catch (error) {
      console.log(`   ❌ Execution failed: ${error.message}`)
    }
  }
}

async function executeWithJudge0(code, language, stdin = '') {
  const languageIds = {
    'python': 71,  // Python 3.8
    'cpp': 54,     // C++17
    'java': 62,    // Java 13
    'javascript': 63, // JavaScript (Node.js)
    'c': 50,       // C (GCC 9.2.0)
    'csharp': 51,  // C# (Mono 6.6.0.161)
    'go': 60,      // Go (1.13.5)
    'rust': 73,    // Rust (1.40.0)
    'php': 68,     // PHP (7.4.1)
    'ruby': 72,    // Ruby (2.7.0)
    'swift': 83,   // Swift (5.2.3)
    'kotlin': 78,  // Kotlin (1.3.70)
    'scala': 81,   // Scala (2.13.2)
    'r': 80,       // R (4.0.0)
    'dart': 87,    // Dart (2.7.2)
    'elixir': 57,  // Elixir (1.9.4)
    'erlang': 58,  // Erlang (OTP 22.2)
    'clojure': 86, // Clojure (1.10.1)
    'haskell': 61, // Haskell (GHC 8.8.1)
    'typescript': 74 // TypeScript (3.7.4)
  }
  
  const languageId = languageIds[language.toLowerCase()]
  if (!languageId) {
    throw new Error(`Unsupported language: ${language}`)
  }
  
  // Submit code
  const submissionResponse = await fetch(`${JUDGE0_URL}/submissions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-RapidAPI-Key': API_KEY,
      'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com'
    },
    body: JSON.stringify({
      source_code: code,
      language_id: languageId,
      stdin: stdin,
      cpu_time_limit: 5,
      memory_limit: 512000,
      enable_network: false
    })
  })
  
  if (!submissionResponse.ok) {
    throw new Error(`Submission failed: ${submissionResponse.status}`)
  }
  
  const submission = await submissionResponse.json()
  
  // Wait for results
  let attempts = 0
  const maxAttempts = 30
  
  while (attempts < maxAttempts) {
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    const resultResponse = await fetch(`${JUDGE0_URL}/submissions/${submission.token}`, {
      headers: {
        'X-RapidAPI-Key': API_KEY,
        'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com'
      }
    })
    
    if (!resultResponse.ok) {
      throw new Error(`Failed to get results: ${resultResponse.status}`)
    }
    
    const result = await resultResponse.json()
    const statusId = result.status?.id
    
    if (statusId === 1 || statusId === 2) { // In Queue, Processing
      attempts++
      continue
    } else {
      // Execution completed
      return {
        status: statusId === 3 ? 'completed' : 'error',
        output: result.stdout || '',
        error: result.stderr || result.compile_output || '',
        execution_time: result.time || 0,
        memory_used: result.memory || 0
      }
    }
  }
  
  throw new Error('Execution timed out')
}

// Run the demonstration
demonstrateJudge0Workflow().catch(console.error) 