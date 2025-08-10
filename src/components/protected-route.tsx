"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/hooks'
import { Loader2, Shield } from 'lucide-react'

interface ProtectedRouteProps {
  children: React.ReactNode
  fallback?: React.ReactNode
}

export function ProtectedRoute({ children, fallback }: ProtectedRouteProps) {
  const { user, loading, isInitialized, sessionValid } = useAuth()
  const router = useRouter()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (isInitialized && !loading && (!user || !sessionValid) && mounted) {
      // Add a small delay for smooth transition
      const timer = setTimeout(() => {
        router.push('/')
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [user, sessionValid, loading, router, mounted, isInitialized])

  // Show loading while checking authentication
  if (!mounted || loading || !isInitialized) {
    return fallback || (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="relative">
            <Shield className="h-16 w-16 text-blue-600 mx-auto mb-4 animate-pulse" />
            <Loader2 className="h-6 w-6 text-blue-600 animate-spin absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Securing Your Session
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Please wait while we verify your authentication...
            </p>
          </div>
        </div>
      </div>
    )
  }

  // Redirect if not authenticated or session invalid
  if (!user || !sessionValid) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center space-y-4">
          <Shield className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Access Denied
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Redirecting to login...
            </p>
          </div>
        </div>
      </div>
    )
  }

  // Render protected content with smooth entrance
  return (
    <div className="animate-in fade-in duration-300">
      {children}
    </div>
  )
} 