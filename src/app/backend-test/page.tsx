"use client"

import { useState } from 'react'
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { backendAPI, WebSocketClient } from '@/lib/backend';

export default function BackendTestPage() {
  const [healthStatus, setHealthStatus] = useState<any>(null)
  const [executionResult, setExecutionResult] = useState<any>(null)
  const [code, setCode] = useState('print("Hello, World!")')
  const [language, setLanguage] = useState('python')
  const [loading, setLoading] = useState(false)
  const [wsClient, setWsClient] = useState<WebSocketClient | null>(null)
  const [wsMessages, setWsMessages] = useState<any[]>([])

  const testHealthCheck = async () => {
    setLoading(true)
    try {
      const result = await backendAPI.healthCheck()
      setHealthStatus(result)
    } catch (error) {
      setHealthStatus({ error: error instanceof Error ? error.message : 'Unknown error' })
    } finally {
      setLoading(false)
    }
  }

  const testCodeExecution = async () => {
    setLoading(true)
    try {
      const result = await backendAPI.executeCode({
        code,
        language,
        test_cases: [
          { input: 'Hello, World!', expected: 'Hello, World!' }
        ]
      })
      setExecutionResult(result)
    } catch (error) {
      setExecutionResult({ error: error instanceof Error ? error.message : 'Unknown error' })
    } finally {
      setLoading(false)
    }
  }

  const testWebSocket = () => {
    const client = new WebSocketClient(`test-${Date.now()}`)
    
    client.onMessage((data) => {
      setWsMessages(prev => [...prev, data])
    })
    
    client.connect(`test-session-${Date.now()}`)
    setWsClient(client)
  }

  const sendCodeUpdate = () => {
    if (wsClient) {
      wsClient.sendCodeUpdate(code)
    }
  }

  const disconnectWebSocket = () => {
    if (wsClient) {
      wsClient.disconnect()
      setWsClient(null)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">🔧 Backend API Test</h1>
        
        <div className="grid gap-6">
          {/* Health Check */}
          <Card>
            <CardHeader>
              <CardTitle>Health Check</CardTitle>
              <CardDescription>Test backend service health</CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={testHealthCheck} disabled={loading}>
                Check Backend Health
              </Button>
              {healthStatus && (
                <pre className="mt-4 bg-gray-100 dark:bg-gray-800 p-4 rounded-lg overflow-auto text-sm">
                  {JSON.stringify(healthStatus, null, 2)}
                </pre>
              )}
            </CardContent>
          </Card>

          {/* Code Execution */}
          <Card>
            <CardHeader>
              <CardTitle>Code Execution</CardTitle>
              <CardDescription>Test code execution in sandbox</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-4">
                <select 
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="px-3 py-2 border rounded-md"
                >
                  <option value="python">Python</option>
                  <option value="javascript">JavaScript</option>
                  <option value="java">Java</option>
                  <option value="cpp">C++</option>
                </select>
                <Button onClick={testCodeExecution} disabled={loading}>
                  Execute Code
                </Button>
              </div>
              
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full h-32 p-3 border rounded-md font-mono text-sm"
                placeholder="Enter your code here..."
              />
              
              {executionResult && (
                <pre className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg overflow-auto text-sm">
                  {JSON.stringify(executionResult, null, 2)}
                </pre>
              )}
            </CardContent>
          </Card>

          {/* WebSocket Test */}
          <Card>
            <CardHeader>
              <CardTitle>WebSocket Test</CardTitle>
              <CardDescription>Test real-time collaboration</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-4">
                <Button onClick={testWebSocket} disabled={!!wsClient}>
                  Connect WebSocket
                </Button>
                <Button onClick={sendCodeUpdate} disabled={!wsClient}>
                  Send Code Update
                </Button>
                <Button onClick={disconnectWebSocket} disabled={!wsClient}>
                  Disconnect
                </Button>
              </div>
              
              <div className="h-32 bg-gray-100 dark:bg-gray-800 p-4 rounded-lg overflow-auto">
                <h4 className="font-semibold mb-2">WebSocket Messages:</h4>
                {wsMessages.map((msg, index) => (
                  <div key={index} className="text-sm mb-1">
                    <span className="text-blue-600">{msg.type}:</span> {JSON.stringify(msg)}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
} 