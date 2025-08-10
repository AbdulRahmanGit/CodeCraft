"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Code, Users, Target, Zap, Mail, Lock, CheckCircle, AlertCircle } from 'lucide-react'
import { useAuth } from '@/lib/hooks'

export default function Home() {
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [showOtpInput, setShowOtpInput] = useState(false)
  const [otpSent, setOtpSent] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const router = useRouter()
  const { user, sendOTP, verifyOTP, loading, error, isInitialized } = useAuth()

  // Redirect if user is already authenticated
  useEffect(() => {
    if (isInitialized && user && !loading) {
      router.push('/dashboard')
    }
  }, [user, router, isInitialized, loading])

  const handleSendOtp = async () => {
    if (!email || isSubmitting) return
    
    setIsSubmitting(true)
    try {
      const result = await sendOTP(email)
      setOtpSent(result.otp || '')
      setShowOtpInput(true)
      // Clear any previous errors
      setOtp('')
    } catch (err) {
      console.error('Failed to send OTP:', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleVerifyOtp = async () => {
    if (!otp || isSubmitting) return
    
    setIsSubmitting(true)
    try {
      const result = await verifyOTP(email, otp)
      console.log('OTP verified successfully:', result)
      
      // Small delay to show success state
      await new Promise(resolve => setTimeout(resolve, 500))
      
      // Navigate to dashboard
      router.push('/dashboard')
    } catch (err) {
      console.error('Failed to verify OTP:', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (!showOtpInput) {
        handleSendOtp()
      } else {
        handleVerifyOtp()
      }
    }
  }

  // Show loading if checking authentication
  if (!isInitialized || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading CodeCraft...</p>
        </div>
      </div>
    )
  }

  // If user is authenticated, show redirect screen
  if (user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <CheckCircle className="h-16 w-16 text-green-400 mx-auto mb-4 animate-pulse" />
          <h2 className="text-2xl font-bold text-white mb-2">Welcome back!</h2>
          <p className="text-gray-300">Redirecting to your dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <Code className="h-12 w-12 text-blue-400 mr-3" />
            <h1 className="text-4xl font-bold text-white">CodeCraft</h1>
          </div>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Master QEA and Full Stack development with hands-on challenges, 
            real-time collaboration, and personalized learning paths.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {/* Features */}
          <div className="space-y-6">
            <Card className="bg-white/10 backdrop-blur-sm border-white/20 hover:bg-white/15 transition-all duration-300">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Target className="h-5 w-5 mr-2" />
                  Domain-Specific Training
                </CardTitle>
                <CardDescription className="text-gray-300">
                  Focused learning paths for QEA and Full Stack development
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-white/10 backdrop-blur-sm border-white/20 hover:bg-white/15 transition-all duration-300">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Zap className="h-5 w-5 mr-2" />
                  Hands-on Challenges
                </CardTitle>
                <CardDescription className="text-gray-300">
                  Real-world coding challenges with instant feedback
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-white/10 backdrop-blur-sm border-white/20 hover:bg-white/15 transition-all duration-300">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Users className="h-5 w-5 mr-2" />
                  Collaborative Learning
                </CardTitle>
                <CardDescription className="text-gray-300">
                  Learn together with real-time collaboration features
                </CardDescription>
              </CardHeader>
            </Card>
          </div>

          {/* Authentication Form */}
          <div className="flex items-center justify-center">
            <Card className="w-full max-w-md bg-white/10 backdrop-blur-sm border-white/20">
              <CardHeader className="text-center">
                <CardTitle className="text-2xl text-white">Welcome to CodeCraft</CardTitle>
                <CardDescription className="text-gray-300">
                  {showOtpInput ? 'Enter your verification code' : 'Sign in with your email'}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {!showOtpInput ? (
                  // Email Input
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label htmlFor="email" className="text-sm font-medium text-gray-300">
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          id="email"
                          type="email"
                          placeholder="Enter your email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          onKeyPress={handleKeyPress}
                          className="pl-10 bg-white/5 border-white/20 text-white placeholder:text-gray-400 focus:border-blue-400"
                          disabled={isSubmitting}
                        />
                      </div>
                    </div>
                    
                    {error && (
                      <div className="flex items-center space-x-2 text-red-400 text-sm">
                        <AlertCircle className="h-4 w-4" />
                        <span>{error}</span>
                      </div>
                    )}
                    
                    <Button 
                      onClick={handleSendOtp}
                      disabled={!email || isSubmitting}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Sending...
                        </>
                      ) : (
                        'Send Verification Code'
                      )}
                    </Button>
                  </div>
                ) : (
                  // OTP Input
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label htmlFor="otp" className="text-sm font-medium text-gray-300">
                        Verification Code
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          id="otp"
                          type="text"
                          placeholder="Enter 6-digit code"
                          value={otp}
                          onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                          onKeyPress={handleKeyPress}
                          className="pl-10 bg-white/5 border-white/20 text-white placeholder:text-gray-400 focus:border-blue-400 text-center text-lg tracking-widest"
                          disabled={isSubmitting}
                          maxLength={6}
                        />
                      </div>
                      <p className="text-xs text-gray-400">
                        Code sent to {email}
                      </p>
                    </div>
                    
                    {error && (
                      <div className="flex items-center space-x-2 text-red-400 text-sm">
                        <AlertCircle className="h-4 w-4" />
                        <span>{error}</span>
                      </div>
                    )}
                    
                    <div className="space-y-2">
                      <Button 
                        onClick={handleVerifyOtp}
                        disabled={otp.length !== 6 || isSubmitting}
                        className="w-full bg-green-600 hover:bg-green-700 text-white"
                      >
                        {isSubmitting ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            Verifying...
                          </>
                        ) : (
                          'Verify & Sign In'
                        )}
                      </Button>
                      
                      <Button 
                        variant="ghost"
                        onClick={() => {
                          setShowOtpInput(false)
                          setOtp('')
                          setError(null)
                        }}
                        disabled={isSubmitting}
                        className="w-full text-gray-400 hover:text-white"
                      >
                        Back to Email
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
} 