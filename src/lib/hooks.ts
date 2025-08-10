import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { db } from './supabase'
import { ClientSessionManager, type SessionData, type SessionUser } from './session-manager'
import type { User, Challenge, Submission, UserProgress } from './supabase'

// Authentication hook with secure session management
export function useAuth() {
  const [user, setUser] = useState<SessionUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isInitialized, setIsInitialized] = useState(false)
  const [sessionValid, setSessionValid] = useState(false)
  const router = useRouter()

  // Initialize auth state with secure session validation
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // First check if we have a valid session in localStorage
        const session = ClientSessionManager.getSession()
        
        if (session && ClientSessionManager.isSessionValid()) {
          setUser(session.user)
          setSessionValid(true)
        } else {
          // Try to validate session with server
          const response = await fetch('/api/auth/session')
          const data = await response.json()
          
          if (data.authenticated && data.user) {
            setUser(data.user)
            setSessionValid(true)
            
            // Store session locally
            ClientSessionManager.storeSession({
              user: data.user,
              issuedAt: Date.now(),
              expiresAt: data.expiresAt
            }, '') // We don't have refresh token from this endpoint
          } else {
            // Session is invalid, clear any stored data
            ClientSessionManager.clearSession()
            setUser(null)
            setSessionValid(false)
          }
        }
      } catch (error) {
        console.error('Failed to initialize auth:', error)
        ClientSessionManager.clearSession()
        setUser(null)
        setSessionValid(false)
      } finally {
        setLoading(false)
        setIsInitialized(true)
      }
    }

    initializeAuth()
  }, [])

  // Handle session refresh when needed
  useEffect(() => {
    if (isInitialized && user && !sessionValid) {
      const refreshSession = async () => {
        try {
          const newSession = await ClientSessionManager.refreshSession()
          if (newSession) {
            setUser(newSession.user)
            setSessionValid(true)
          } else {
            // Refresh failed, logout
            setUser(null)
            setSessionValid(false)
            router.push('/')
          }
        } catch (error) {
          console.error('Session refresh failed:', error)
          setUser(null)
          setSessionValid(false)
          router.push('/')
        }
      }

      refreshSession()
    }
  }, [isInitialized, user, sessionValid, router])

  const sendOTP = async (email: string) => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch('/api/auth/otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      })
      
      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to send OTP')
      }
      
      return data
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to send OTP'
      setError(errorMessage)
      throw err
    } finally {
      setLoading(false)
    }
  }

  const verifyOTP = async (email: string, otp: string) => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch('/api/auth/otp', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp })
      })
      
      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to verify OTP')
      }
      
      // Update user state and store session
      setUser(data.user)
      setSessionValid(true)
      
      // Store session data
      if (data.session && data.refreshToken) {
        ClientSessionManager.storeSession(data.session, data.refreshToken)
      }
      
      return data
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to verify OTP'
      setError(errorMessage)
      throw err
    } finally {
      setLoading(false)
    }
  }

  const logout = async () => {
    try {
      // Call logout API to clear server-side session
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })
      
      if (!response.ok) {
        throw new Error('Logout failed')
      }
      
      console.log('✅ Logout successful')
    } catch (error) {
      console.error('Logout API call failed:', error)
    } finally {
      // Clear client-side session
      ClientSessionManager.clearSession()
      setUser(null)
      setSessionValid(false)
      setError(null)
      
      // Force redirect to login page and clear any cached data
      window.location.href = '/'
    }
  }

  return {
    user,
    loading,
    error,
    isInitialized,
    sessionValid,
    sendOTP,
    verifyOTP,
    logout
  }
}

// Challenges hook
export function useChallenges(domain?: string, difficulty?: string) {
  const [challenges, setChallenges] = useState<Challenge[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchChallenges = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch(`/api/challenges?${new URLSearchParams({
        ...(domain && { domain }),
        ...(difficulty && { difficulty })
      })}`)
      
      const data = await response.json()
      
      if (!data.success) {
        throw new Error(data.error || 'Failed to fetch challenges')
      }
      
      setChallenges(data.data)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch challenges'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchChallenges()
  }, [domain, difficulty])

  return {
    challenges,
    loading,
    error,
    refetch: fetchChallenges
  }
}

// Submissions hook
export function useSubmissions(userId?: number) {
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchSubmissions = async () => {
    if (!userId) return
    
    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch(`/api/submissions?user_id=${userId}`)
      const data = await response.json()
      
      if (!data.success) {
        throw new Error(data.error || 'Failed to fetch submissions')
      }
      
      setSubmissions(data.data)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch submissions'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const createSubmission = async (submissionData: {
    user_id: number
    challenge_id: number
    code: string
    language: string
  }) => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submissionData)
      })
      
      const data = await response.json()
      
      if (!data.success) {
        throw new Error(data.error || 'Failed to create submission')
      }
      
      // Refresh submissions
      await fetchSubmissions()
      
      return data.data
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create submission'
      setError(errorMessage)
      throw err
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSubmissions()
  }, [userId])

  return {
    submissions,
    loading,
    error,
    createSubmission,
    refetch: fetchSubmissions
  }
}

// Progress hook
export function useProgress(userId?: number) {
  const [progress, setProgress] = useState<UserProgress[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchProgress = async () => {
    if (!userId) return
    
    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch(`/api/progress?user_id=${userId}`)
      const data = await response.json()
      
      if (!data.success) {
        throw new Error(data.error || 'Failed to fetch progress')
      }
      
      setProgress(data.data)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch progress'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const updateProgress = async (progressData: {
    user_id: number
    challenge_id: number
    completed?: boolean
    attempts?: number
    best_score?: number
  }) => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(progressData)
      })
      
      const data = await response.json()
      
      if (!data.success) {
        throw new Error(data.error || 'Failed to update progress')
      }
      
      // Refresh progress
      await fetchProgress()
      
      return data.data
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update progress'
      setError(errorMessage)
      throw err
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProgress()
  }, [userId])

  return {
    progress,
    loading,
    error,
    updateProgress,
    refetch: fetchProgress
  }
} 