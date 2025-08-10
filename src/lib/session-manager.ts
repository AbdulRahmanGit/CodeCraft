import { jwtVerify, SignJWT } from 'jose'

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
}

// Client-side session management only
export class ClientSessionManager {
  private static readonly SESSION_KEY = 'codecraft_session'
  private static readonly REFRESH_KEY = 'codecraft_refresh'
  private static secret = new TextEncoder().encode(SESSION_SECRET)

  // Store session data in localStorage (client-side)
  static storeSession(sessionData: SessionData, refreshToken: string): void {
    try {
      localStorage.setItem(this.SESSION_KEY, JSON.stringify(sessionData))
      localStorage.setItem(this.REFRESH_KEY, refreshToken)
    } catch (error) {
      console.error('Failed to store session:', error)
    }
  }

  // Get session data from localStorage (client-side)
  static getSession(): SessionData | null {
    try {
      const sessionStr = localStorage.getItem(this.SESSION_KEY)
      if (!sessionStr) return null

      const session: SessionData = JSON.parse(sessionStr)
      
      // Check if session is expired
      if (Date.now() > session.expiresAt) {
        this.clearSession()
        return null
      }

      return session
    } catch (error) {
      console.error('Failed to get session:', error)
      this.clearSession()
      return null
    }
  }

  // Get refresh token (client-side)
  static getRefreshToken(): string | null {
    try {
      return localStorage.getItem(this.REFRESH_KEY)
    } catch (error) {
      console.error('Failed to get refresh token:', error)
      return null
    }
  }

  // Clear session data (client-side)
  static clearSession(): void {
    try {
      localStorage.removeItem(this.SESSION_KEY)
      localStorage.removeItem(this.REFRESH_KEY)
    } catch (error) {
      console.error('Failed to clear session:', error)
    }
  }

  // Check if session is valid (client-side)
  static isSessionValid(): boolean {
    const session = this.getSession()
    return session !== null && Date.now() < session.expiresAt
  }

  // Refresh session (client-side)
  static async refreshSession(): Promise<SessionData | null> {
    try {
      const refreshToken = this.getRefreshToken()
      if (!refreshToken) return null

      const response = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken }),
      })

      if (!response.ok) {
        this.clearSession()
        return null
      }

      const data = await response.json()
      this.storeSession(data.session, data.refreshToken)
      return data.session
    } catch (error) {
      console.error('Failed to refresh session:', error)
      this.clearSession()
      return null
    }
  }

  // Verify JWT token (client-side)
  static async verifyToken(token: string): Promise<SessionData | null> {
    try {
      const { payload } = await jwtVerify(token, this.secret)
      return payload as unknown as SessionData
    } catch (error) {
      console.error('Token verification failed:', error)
      return null
    }
  }
} 