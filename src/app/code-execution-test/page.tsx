"use client"

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import MonacoEditor from '@/components/monaco-editor'
import { backendAPI } from '@/lib/backend'
import { Play, CheckCircle, XCircle, Clock, Zap } from 'lucide-react'

export default function CodeExecutionTestPage() {
  const [testResults, setTestResults] = useState<any[]>([])
  const [isRunning, setIsRunning] = useState(false)

  const testCases = [
    {
      name: "Python Basic",
      language: "python",
      code: `print("Hello, World!")
print("Python is working!")`,
      expected: "Hello, World!\nPython is working!"
    },
    {
      name: "JavaScript Basic",
      language: "javascript",
      code: `console.log("Hello, World!");
console.log("JavaScript is working!");`,
      expected: "Hello, World!\nJavaScript is working!"
    },
    {
      name: "Python Function",
      language: "python",
      code: `def add(a, b):
    return a + b

result = add(5, 3)
print(f"5 + 3 = {result}")`,
      expected: "5 + 3 = 8"
    },
    {
      name: "JavaScript Function",
      language: "javascript",
      code: `function multiply(a, b) {
    return a * b;
}

const result = multiply(4, 6);
console.log(\`4 * 6 = \${result}\`);`,
      expected: "4 * 6 = 24"
    },
    {
      name: "Python Error Handling",
      language: "python",
      code: `try:
    result = 10 / 0
except ZeroDivisionError as e:
    print(f"Error: {e}")
    print("Error handling works!")`,
      expected: "Error: division by zero\nError handling works!"
    }
  ]

  const runAllTests = async () => {
    setIsRunning(true)
    setTestResults([])
    
    const results = []
    
    for (const testCase of testCases) {
      try {
        console.log(`🧪 Running test: ${testCase.name}`)
        
        const result = await backendAPI.executeCode({
          code: testCase.code,
          language: testCase.language,
          test_cases: []
        })
        
        const passed = result.status === 'completed' && 
                      result.output?.trim() === testCase.expected.trim()
        
        results.push({
          name: testCase.name,
          language: testCase.language,
          status: passed ? 'passed' : 'failed',
          output: result.output,
          expected: testCase.expected,
          error: result.error,
          execution_time: result.execution_time,
          executor: result.executor
        })
        
        console.log(`✅ Test ${testCase.name}: ${passed ? 'PASSED' : 'FAILED'}`)
      } catch (error) {
        console.error(`❌ Test ${testCase.name} failed:`, error)
        results.push({
          name: testCase.name,
          language: testCase.language,
          status: 'error',
          output: '',
          expected: testCase.expected,
          error: error instanceof Error ? error.message : 'Unknown error',
          execution_time: 0,
          executor: 'none'
        })
      }
    }
    
    setTestResults(results)
    setIsRunning(false)
  }

  const runSingleTest = async (testCase: typeof testCases[0]) => {
    try {
      console.log(`🧪 Running single test: ${testCase.name}`)
      
      const result = await backendAPI.executeCode({
        code: testCase.code,
        language: testCase.language,
        test_cases: []
      })
      
      const passed = result.status === 'completed' && 
                    result.output?.trim() === testCase.expected.trim()
      
      setTestResults([{
        name: testCase.name,
        language: testCase.language,
        status: passed ? 'passed' : 'failed',
        output: result.output,
        expected: testCase.expected,
        error: result.error,
        execution_time: result.execution_time,
        executor: result.executor
      }])
      
      console.log(`✅ Single test ${testCase.name}: ${passed ? 'PASSED' : 'FAILED'}`)
    } catch (error) {
      console.error(`❌ Single test ${testCase.name} failed:`, error)
      setTestResults([{
        name: testCase.name,
        language: testCase.language,
        status: 'error',
        output: '',
        expected: testCase.expected,
        error: error instanceof Error ? error.message : 'Unknown error',
        execution_time: 0,
        executor: 'none'
      }])
    }
  }

  const passedTests = testResults.filter(r => r.status === 'passed').length
  const failedTests = testResults.filter(r => r.status === 'failed').length
  const errorTests = testResults.filter(r => r.status === 'error').length

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Code Execution Test Suite
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Comprehensive testing of code execution across all supported languages and features
          </p>
        </div>

        {/* Test Controls */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5" />
              Test Controls
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <Button 
                onClick={runAllTests} 
                disabled={isRunning}
                className="bg-green-600 hover:bg-green-700"
              >
                <Play className="w-4 h-4 mr-2" />
                {isRunning ? 'Running Tests...' : 'Run All Tests'}
              </Button>
              
              {testResults.length > 0 && (
                <div className="flex gap-2">
                  <Badge variant="default" className="bg-green-100 text-green-800">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    {passedTests} Passed
                  </Badge>
                  <Badge variant="destructive">
                    <XCircle className="w-3 h-3 mr-1" />
                    {failedTests} Failed
                  </Badge>
                  <Badge variant="secondary">
                    <Clock className="w-3 h-3 mr-1" />
                    {errorTests} Errors
                  </Badge>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Test Cases */}
          <Card>
            <CardHeader>
              <CardTitle>Test Cases</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {testCases.map((testCase, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold">{testCase.name}</h3>
                      <Badge variant="outline">{testCase.language}</Badge>
                    </div>
                    <pre className="text-sm bg-gray-100 dark:bg-gray-800 p-2 rounded mb-2 overflow-x-auto">
                      {testCase.code}
                    </pre>
                    <Button 
                      size="sm" 
                      onClick={() => runSingleTest(testCase)}
                      disabled={isRunning}
                    >
                      <Play className="w-3 h-3 mr-1" />
                      Run Test
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Test Results */}
          <Card>
            <CardHeader>
              <CardTitle>Test Results</CardTitle>
            </CardHeader>
            <CardContent>
              {testResults.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No test results yet. Run some tests to see results here.
                </div>
              ) : (
                <div className="space-y-4">
                  {testResults.map((result, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold">{result.name}</h3>
                        <Badge 
                          variant={result.status === 'passed' ? 'default' : 'destructive'}
                          className={result.status === 'passed' ? 'bg-green-100 text-green-800' : ''}
                        >
                          {result.status === 'passed' ? (
                            <CheckCircle className="w-3 h-3 mr-1" />
                          ) : (
                            <XCircle className="w-3 h-3 mr-1" />
                          )}
                          {result.status}
                        </Badge>
                      </div>
                      
                      <div className="text-sm space-y-2">
                        <div>
                          <strong>Language:</strong> {result.language}
                        </div>
                        <div>
                          <strong>Executor:</strong> {result.executor || 'Unknown'}
                        </div>
                        {result.execution_time && (
                          <div>
                            <strong>Time:</strong> {result.execution_time.toFixed(2)}s
                          </div>
                        )}
                        
                        {result.output && (
                          <div>
                            <strong>Output:</strong>
                            <pre className="bg-gray-100 dark:bg-gray-800 p-2 rounded mt-1 text-xs overflow-x-auto">
                              {result.output}
                            </pre>
                          </div>
                        )}
                        
                        {result.error && (
                          <div>
                            <strong>Error:</strong>
                            <pre className="bg-red-100 dark:bg-red-900/20 p-2 rounded mt-1 text-xs text-red-700 dark:text-red-300 overflow-x-auto">
                              {result.error}
                            </pre>
                          </div>
                        )}
                        
                        {result.status === 'failed' && (
                          <div>
                            <strong>Expected:</strong>
                            <pre className="bg-blue-100 dark:bg-blue-900/20 p-2 rounded mt-1 text-xs overflow-x-auto">
                              {result.expected}
                            </pre>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Interactive Editor */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Interactive Code Editor</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-96">
              <MonacoEditor
                initialCode={`# Interactive Code Editor
# Write your code here and test it!

print("Hello from the interactive editor!")
print("You can test any language supported by the backend.")

# Example: Calculate factorial
def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

print(f"Factorial of 5: {factorial(5)}")`}
                language="python"
                onExecute={async (code) => {
                  try {
                    return await backendAPI.executeCode({
                      code,
                      language: 'python',
                      test_cases: []
                    })
                  } catch (error) {
                    return {
                      status: 'error',
                      error: error instanceof Error ? error.message : 'Execution failed',
                      execution_time: 0,
                      memory_used: 0
                    }
                  }
                }}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
} 