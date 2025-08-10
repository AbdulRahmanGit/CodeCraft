"use client"

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuth } from '@/lib/hooks'
import Link from 'next/link'

export default function TestLogoutPage() {
  const { user, logout, isInitialized } = useAuth()
  const [testResults, setTestResults] = useState<string[]>([])

  const addTestResult = (result: string) => {
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${result}`])
  }

  const testLogout = async () => {
    addTestResult('Starting logout test...')
    
    // Test 1: Check if user is logged in
    if (!user) {
      addTestResult('❌ No user logged in - please login first')
      return
    }
    addTestResult(`✅ User logged in: ${user.email}`)

    // Test 2: Perform logout
    addTestResult('🔄 Performing logout...')
    await logout()
    addTestResult('✅ Logout function called')

    // Test 3: Check if redirected
    setTimeout(() => {
      if (window.location.pathname === '/') {
        addTestResult('✅ Successfully redirected to login page')
      } else {
        addTestResult(`❌ Not redirected to login page. Current path: ${window.location.pathname}`)
      }
    }, 1000)
  }

  const testProtectedRoute = () => {
    addTestResult('🔄 Testing protected route access...')
    window.location.href = '/code-editor'
  }

  const clearResults = () => {
    setTestResults([])
  }

  useEffect(() => {
    if (isInitialized) {
      addTestResult(`🔍 Auth initialized. User: ${user ? user.email : 'None'}`)
    }
  }, [isInitialized, user])

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Logout Functionality Test
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Test the logout functionality and middleware protection
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Test Controls */}
          <Card>
            <CardHeader>
              <CardTitle>Test Controls</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  <strong>Current User:</strong> {user ? user.email : 'None'}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  <strong>Auth Status:</strong> {isInitialized ? 'Initialized' : 'Loading...'}
                </p>
              </div>

              <div className="space-y-2">
                <Button 
                  onClick={testLogout}
                  disabled={!user}
                  className="w-full"
                >
                  Test Logout
                </Button>
                
                <Button 
                  onClick={testProtectedRoute}
                  variant="outline"
                  className="w-full"
                >
                  Test Protected Route Access
                </Button>
                
                <Button 
                  onClick={clearResults}
                  variant="outline"
                  className="w-full"
                >
                  Clear Results
                </Button>
              </div>

              <div className="pt-4">
                <Link href="/">
                  <Button variant="ghost" className="w-full">
                    Back to Login
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Test Results */}
          <Card>
            <CardHeader>
              <CardTitle>Test Results</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg h-64 overflow-y-auto">
                {testResults.length === 0 ? (
                  <p className="text-gray-500 dark:text-gray-400 text-sm">
                    No test results yet. Run a test to see results here.
                  </p>
                ) : (
                  <div className="space-y-1">
                    {testResults.map((result, index) => (
                      <div key={index} className="text-sm font-mono">
                        {result}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Instructions */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Test Instructions</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="list-decimal list-inside space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <li>First, make sure you're logged in (go to home page and login)</li>
              <li>Come back to this page and click "Test Logout"</li>
              <li>You should be redirected to the login page</li>
              <li>Try to access a protected route (like /code-editor) - you should be redirected back to login</li>
              <li>Check the test results to see what happened</li>
            </ol>
          </CardContent>
        </Card>
      </div>
    </div>
  )
} 