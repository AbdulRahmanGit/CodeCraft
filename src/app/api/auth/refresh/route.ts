import { NextRequest, NextResponse } from 'next/server'
import { ServerSessionManager } from '@/lib/server-session-manager'
import { db } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const { refreshToken } = await request.json()

    if (!refreshToken) {
      return NextResponse.json(
        { error: 'Refresh token is required' },
        { status: 400 }
      )
    }

    // Verify refresh token
    const refreshData = await ServerSessionManager.verifyRefreshToken(refreshToken)
    if (!refreshData) {
      return NextResponse.json(
        { error: 'Invalid or expired refresh token' },
        { status: 401 }
      )
    }

    // Get user from database
    const user = await db.getUserByEmail(refreshData.email)
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Create new session
    const sessionUser = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      verified: true
    }

    const { accessToken, refreshToken: newRefreshToken } = await ServerSessionManager.createSession(sessionUser)

    // Set new cookies
    await ServerSessionManager.setSessionCookies(accessToken, newRefreshToken)

    return NextResponse.json({
      message: 'Session refreshed successfully',
      session: {
        user: sessionUser,
        issuedAt: Date.now(),
        expiresAt: Date.now() + (24 * 60 * 60 * 1000) // 24 hours
      },
      refreshToken: newRefreshToken
    })

  } catch (error) {
    console.error('Session refresh error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
} 