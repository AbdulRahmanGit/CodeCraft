"use client"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'

export default function BackendTestPage() {
  const [healthStatus, setHealthStatus] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const checkHealth = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch('http://localhost:8000/health')
      if (response.ok) {
        const data = await response.json()
        setHealthStatus(data)
      } else {
        setError('Backend not accessible')
      }
    } catch (err) {
      setError('Failed to connect to backend')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Backend Health Check</h1>
        
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Backend Status</CardTitle>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={checkHealth}
              disabled={loading}
              className="mb-4"
            >
              {loading ? 'Checking...' : 'Check Backend Health'}
            </Button>
            
            {error && (
              <div className="p-4 bg-red-100 border border-red-300 rounded-lg">
                <p className="text-red-800">{error}</p>
              </div>
            )}
            
            {healthStatus && (
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <span>Status:</span>
                  <Badge variant={healthStatus.status === 'healthy' ? 'default' : 'destructive'}>
                    {healthStatus.status}
                  </Badge>
                </div>
                
                <div>
                  <h3 className="font-semibold mb-2">Services:</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(healthStatus.services).map(([service, status]) => (
                      <div key={service} className="flex items-center space-x-2">
                        <span className="capitalize">{service}:</span>
                        <Badge variant={status === 'healthy' ? 'default' : 'secondary'}>
                          {status as string}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h3 className="font-semibold mb-2">Timestamp:</h3>
                  <p className="text-sm text-gray-600">{healthStatus.timestamp}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
} 