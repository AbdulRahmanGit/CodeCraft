import { NextRequest, NextResponse } from 'next/server'
import { ServerSessionManager } from '@/lib/server-session-manager'

export async function GET(request: NextRequest) {
  try {
    const session = await ServerSessionManager.getSessionFromCookies()
    
    if (!session) {
      return NextResponse.json(
        { authenticated: false, user: null },
        { status: 401 }
      )
    }

    return NextResponse.json({
      authenticated: true,
      user: session.user,
      expiresAt: session.expiresAt
    })

  } catch (error) {
    console.error('Session validation error:', error)
    return NextResponse.json(
      { authenticated: false, user: null },
      { status: 401 }
    )
  }
} 