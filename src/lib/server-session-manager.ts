import { jwtVerify, SignJWT } from 'jose'
import { cookies } from 'next/headers'

// Session configuration
const SESSION_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production'
const SESSION_DURATION = 24 * 60 * 60 * 1000 // 24 hours in milliseconds
const REFRESH_DURATION = 7 * 24 * 60 * 60 * 1000 // 7 days in milliseconds

export interface SessionUser {
  id: number
  email: string
  name?: string
  role: string
  verified: boolean
}

export interface SessionData {
  user: SessionUser
  issuedAt: number
  expiresAt: number
  refreshToken?: string
  [key: string]: any
}

// Server-side session management
export class ServerSessionManager {
  private static secret = new TextEncoder().encode(SESSION_SECRET)

  // Create a new session
  static async createSession(user: SessionUser): Promise<{ accessToken: string; refreshToken: string }> {
    const now = Date.now()
    const expiresAt = now + SESSION_DURATION
    const refreshExpiresAt = now + REFRESH_DURATION

    const sessionData: SessionData = {
      user,
      issuedAt: now,
      expiresAt
    }

    // Create access token
    const accessToken = await new SignJWT(sessionData)
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime(new Date(expiresAt))
      .sign(this.secret)

    // Create refresh token
    const refreshToken = await new SignJWT({
      userId: user.id,
      email: user.email,
      issuedAt: now,
      expiresAt: refreshExpiresAt
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime(new Date(refreshExpiresAt))
      .sign(this.secret)

    return { accessToken, refreshToken }
  }

  // Verify and decode session token
  static async verifySession(token: string): Promise<SessionData | null> {
    try {
      const { payload } = await jwtVerify(token, this.secret)
      return payload as SessionData
    } catch (error) {
      console.error('Session verification failed:', error)
      return null
    }
  }

  // Verify refresh token
  static async verifyRefreshToken(token: string): Promise<{ userId: number; email: string } | null> {
    try {
      const { payload } = await jwtVerify(token, this.secret)
      return {
        userId: payload.userId as number,
        email: payload.email as string
      }
    } catch (error) {
      console.error('Refresh token verification failed:', error)
      return null
    }
  }

  // Refresh session with new tokens
  static async refreshSession(refreshToken: string, user: SessionUser): Promise<{ accessToken: string; refreshToken: string } | null> {
    const refreshData = await this.verifyRefreshToken(refreshToken)
    if (!refreshData || refreshData.userId !== user.id) {
      return null
    }

    return this.createSession(user)
  }

  // Get session from cookies (server-side)
  static async getSessionFromCookies(): Promise<SessionData | null> {
    try {
      const cookieStore = await cookies()
      const accessToken = cookieStore.get('access_token')?.value
      const refreshToken = cookieStore.get('refresh_token')?.value

      if (!accessToken) {
        return null
      }

      const session = await this.verifySession(accessToken)
      if (session) {
        return session
      }

      // Try to refresh if access token is expired but refresh token exists
      if (refreshToken) {
        const refreshData = await this.verifyRefreshToken(refreshToken)
        if (refreshData) {
          // In a real app, you'd fetch the user from database here
          // For now, we'll return null and let the client handle refresh
          return null
        }
      }

      return null
    } catch (error) {
      console.error('Error getting session from cookies:', error)
      return null
    }
  }

  // Set session cookies (server-side)
  static async setSessionCookies(accessToken: string, refreshToken: string): Promise<void> {
    const cookieStore = await cookies()
    
    // Set access token (short-lived, httpOnly)
    cookieStore.set('access_token', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: SESSION_DURATION / 1000,
      path: '/'
    })

    // Set refresh token (longer-lived, httpOnly)
    cookieStore.set('refresh_token', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: REFRESH_DURATION / 1000,
      path: '/'
    })
  }

  // Clear session cookies (server-side)
  static async clearSessionCookies(): Promise<void> {
    const cookieStore = await cookies()
    
    cookieStore.delete('access_token')
    cookieStore.delete('refresh_token')
  }
} 