"use client"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function TestPage() {
  const [email, setEmail] = useState('test@example.com')
  const [otp, setOtp] = useState('')
  const [otpSent, setOtpSent] = useState('')
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const testOTP = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/auth/otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      })
      
      const data = await response.json()
      setResult({ type: 'OTP Send', status: response.status, data })
      if (data.otp) {
        setOtpSent(data.otp)
      }
    } catch (error) {
      setResult({ type: 'OTP Send', error: error instanceof Error ? error.message : 'Unknown error' })
    } finally {
      setLoading(false)
    }
  }

  const testOTPVerify = async () => {
    if (!otp) return
    setLoading(true)
    try {
      const response = await fetch('/api/auth/otp', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp })
      })
      
      const data = await response.json()
      setResult({ type: 'OTP Verify', status: response.status, data })
    } catch (error) {
      setResult({ type: 'OTP Verify', error: error instanceof Error ? error.message : 'Unknown error' })
    } finally {
      setLoading(false)
    }
  }

  const testChallenges = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/challenges?domain=qea')
      const data = await response.json()
      setResult({ type: 'Challenges', status: response.status, data })
    } catch (error) {
      setResult({ type: 'Challenges', error: error instanceof Error ? error.message : 'Unknown error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">🧪 API Test Page</h1>
        
        <div className="grid gap-6">
          {/* OTP Test */}
          <Card>
            <CardHeader>
              <CardTitle>OTP Authentication Test</CardTitle>
              <CardDescription>Test the OTP sending and verification</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-4">
                <Input
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1"
                />
                <Button onClick={testOTP} disabled={loading}>
                  Send OTP
                </Button>
              </div>
              
              {otpSent && (
                <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
                  <p className="text-sm">OTP: <strong>{otpSent}</strong></p>
                </div>
              )}
              
              <div className="flex gap-4">
                <Input
                  placeholder="Enter OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="flex-1"
                />
                <Button onClick={testOTPVerify} disabled={loading || !otp}>
                  Verify OTP
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Challenges Test */}
          <Card>
            <CardHeader>
              <CardTitle>Challenges API Test</CardTitle>
              <CardDescription>Test fetching challenges</CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={testChallenges} disabled={loading}>
                Get QEA Challenges
              </Button>
            </CardContent>
          </Card>

          {/* Results */}
          {result && (
            <Card>
              <CardHeader>
                <CardTitle>Test Results</CardTitle>
                <CardDescription>{result.type}</CardDescription>
              </CardHeader>
              <CardContent>
                <pre className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg overflow-auto text-sm">
                  {JSON.stringify(result, null, 2)}
                </pre>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
} 