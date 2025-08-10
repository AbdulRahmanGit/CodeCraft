import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { jwtVerify, SignJWT } from 'jose'

// Enhanced session configuration
const SESSION_SECRET = process.env.JWT_SECRET || 'Cognizant-2025'
const secret = new TextEncoder().encode(SESSION_SECRET)

// Token configuration
const ACCESS_TOKEN_EXPIRY = '15m' // 15 minutes
const REFRESH_TOKEN_EXPIRY = '7d' // 7 days

// Protected routes that require authentication
const protectedRoutes = [
  '/dashboard',
  '/code-editor',
  '/challenges',
  '/challenge',
  '/admin',
  '/backend-test'
]

// Public routes that don't require authentication
const publicRoutes = [
  '/',
  '/login',
  '/api/auth/otp',
  '/api/auth/refresh', 
  '/api/auth/logout',
  '/api/auth/session',
  '/api/health'
]

// API routes that require authentication
const protectedApiRoutes = [
  '/api/submissions',
  '/api/progress'
]

// Rate limiting configuration
const RATE_LIMIT_WINDOW = 15 * 60 * 1000 // 15 minutes
const RATE_LIMIT_MAX_REQUESTS = 100 // Max requests per window
const rateLimitMap = new Map<string, { count: number; resetTime: number }>()

// Security headers
const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' https:",
  'Referrer-Policy': 'strict-origin-when-cross-origin'
}

// Enhanced route checking
function isProtectedRoute(pathname: string): boolean {
  return protectedRoutes.some(route => pathname.startsWith(route))
}

function isPublicRoute(pathname: string): boolean {
  return publicRoutes.some(route => pathname.startsWith(route))
}

function isProtectedApiRoute(pathname: string): boolean {
  return protectedApiRoutes.some(route => pathname.startsWith(route))
}

// Enhanced JWT token verification with better error handling
async function verifyToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, secret, {
      algorithms: ['HS256']
    })
    
    // Validate required fields
    if (!payload.sub || !payload.email || !payload.exp) {
      console.log('❌ Token missing required fields')
      return null
    }
    
    // Check if token is expired
    const now = Math.floor(Date.now() / 1000)
    if (payload.exp && payload.exp < now) {
      console.log('❌ Token expired')
      return null
    }
    
    return payload
  } catch (error) {
    console.log('❌ Token verification failed:', error instanceof Error ? error.message : 'Unknown error')
    return null
  }
}

// Generate new access token
async function generateAccessToken(payload: any) {
  try {
    const token = await new SignJWT({
      sub: payload.sub,
      email: payload.email,
      name: payload.name,
      role: payload.role || 'user'
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime(ACCESS_TOKEN_EXPIRY)
      .sign(secret)
    
    return token
  } catch (error) {
    console.log('❌ Failed to generate access token:', error)
    return null
  }
}

// Rate limiting check
function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const userLimit = rateLimitMap.get(ip)
  
  if (!userLimit || now > userLimit.resetTime) {
    // Reset rate limit window
    rateLimitMap.set(ip, {
      count: 1,
      resetTime: now + RATE_LIMIT_WINDOW
    })
    return true
  }
  
  if (userLimit.count >= RATE_LIMIT_MAX_REQUESTS) {
    return false
  }
  
  userLimit.count++
  return true
}

// Get client IP address
function getClientIP(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for')
  const realIP = request.headers.get('x-real-ip')
  
  if (forwarded) {
    return forwarded.split(',')[0].trim()
  }
  
  if (realIP) {
    return realIP
  }
  
  return request.ip || 'unknown'
}

// Log security events
function logSecurityEvent(event: string, details: any, request: NextRequest) {
  const timestamp = new Date().toISOString()
  const ip = getClientIP(request)
  const userAgent = request.headers.get('user-agent') || 'unknown'
  
  console.log(`🔒 Security Event [${timestamp}]: ${event}`, {
    ip,
    userAgent,
    pathname: request.nextUrl.pathname,
    ...details
  })
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const response = NextResponse.next()
  
  // Add security headers to all responses
  Object.entries(securityHeaders).forEach(([key, value]) => {
    response.headers.set(key, value)
  })
  
  // Skip middleware for static files and most API routes
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon') ||
    pathname.includes('.') ||
    pathname.startsWith('/api/health')
  ) {
    return response
  }
  
  // Rate limiting for all requests
  const clientIP = getClientIP(request)
  if (!checkRateLimit(clientIP)) {
    logSecurityEvent('RATE_LIMIT_EXCEEDED', { ip: clientIP }, request)
    return new NextResponse('Too Many Requests', {
      status: 429,
      headers: {
        'Retry-After': '900', // 15 minutes
        ...securityHeaders
      }
    })
  }
  
  // Allow public routes
  if (isPublicRoute(pathname)) {
    return response
  }
  
  // Check protected API routes
  if (isProtectedApiRoute(pathname)) {
    const authHeader = request.headers.get('authorization')
    const accessToken = authHeader?.replace('Bearer ', '') || request.cookies.get('access_token')?.value
    
    if (!accessToken) {
      logSecurityEvent('API_ACCESS_DENIED', { reason: 'No token provided' }, request)
      return new NextResponse('Unauthorized', {
        status: 401,
        headers: {
          'WWW-Authenticate': 'Bearer',
          ...securityHeaders
        }
      })
    }
    
    const payload = await verifyToken(accessToken)
    if (!payload) {
      logSecurityEvent('API_ACCESS_DENIED', { reason: 'Invalid token' }, request)
      return new NextResponse('Unauthorized', {
        status: 401,
        headers: {
          'WWW-Authenticate': 'Bearer',
          ...securityHeaders
        }
      })
    }
    
    // Add user info to headers for backend processing
    response.headers.set('X-User-ID', payload.sub as string)
    response.headers.set('X-User-Email', payload.email as string)
    response.headers.set('X-User-Role', payload.role as string || 'user')
    
    return response
  }
  
  // Check protected routes (pages)
  if (isProtectedRoute(pathname)) {
    const accessToken = request.cookies.get('access_token')?.value
    const refreshToken = request.cookies.get('refresh_token')?.value
    
    console.log('🔒 Middleware checking protected route:', pathname)
    console.log('🔑 Tokens present - Access:', !!accessToken, 'Refresh:', !!refreshToken)
    
    // If no tokens exist, redirect to login
    if (!accessToken && !refreshToken) {
      logSecurityEvent('ACCESS_DENIED', { reason: 'No tokens found' }, request)
      const loginUrl = new URL('/', request.url)
      return NextResponse.redirect(loginUrl)
    }
    
    // Verify access token
    if (accessToken) {
      const payload = await verifyToken(accessToken)
      if (payload) {
        console.log('✅ Access token valid for user:', payload.email)
        
        // Add user info to response headers
        response.headers.set('X-User-ID', payload.sub as string)
        response.headers.set('X-User-Email', payload.email as string)
        response.headers.set('X-User-Role', payload.role as string || 'user')
        
        return response
      } else {
        console.log('❌ Access token invalid, attempting refresh')
        logSecurityEvent('TOKEN_INVALID', { type: 'access_token' }, request)
      }
    }
    
    // Access token is invalid/missing, try refresh token
    if (refreshToken) {
      const refreshPayload = await verifyToken(refreshToken)
      if (refreshPayload) {
        console.log('🔄 Refresh token valid, generating new access token')
        
        // Generate new access token
        const newAccessToken = await generateAccessToken(refreshPayload)
        if (newAccessToken) {
          console.log('✅ New access token generated')
          
          // Set new access token and continue
          const redirectResponse = NextResponse.next()
          redirectResponse.cookies.set('access_token', newAccessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 15 * 60 // 15 minutes
          })
          
          // Add user info to headers
          redirectResponse.headers.set('X-User-ID', refreshPayload.sub as string)
          redirectResponse.headers.set('X-User-Email', refreshPayload.email as string)
          redirectResponse.headers.set('X-User-Role', refreshPayload.role as string || 'user')
          
          logSecurityEvent('TOKEN_REFRESHED', { user: refreshPayload.email }, request)
          return redirectResponse
        } else {
          console.log('❌ Failed to generate new access token')
          logSecurityEvent('TOKEN_REFRESH_FAILED', { user: refreshPayload.email }, request)
        }
      } else {
        console.log('❌ Refresh token invalid')
        logSecurityEvent('TOKEN_INVALID', { type: 'refresh_token' }, request)
      }
    }
    
    // No valid tokens, clear cookies and redirect
    console.log('❌ No valid tokens, redirecting to login')
    logSecurityEvent('ACCESS_DENIED', { reason: 'Invalid tokens' }, request)
    
    const loginUrl = new URL('/', request.url)
    const redirectResponse = NextResponse.redirect(loginUrl)
    redirectResponse.cookies.delete('access_token')
    redirectResponse.cookies.delete('refresh_token')
    
    return redirectResponse
  }
  
  // Allow all other routes
  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
} 