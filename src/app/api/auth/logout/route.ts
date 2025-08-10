import { NextRequest, NextResponse } from 'next/server'
import { ServerSessionManager } from '@/lib/server-session-manager'

export async function POST(request: NextRequest) {
  try {
    // Clear session cookies
    await ServerSessionManager.clearSessionCookies()

    // Create response with cleared cookies
    const response = NextResponse.json({
      message: 'Logged out successfully'
    })

    // Also clear cookies in response headers for immediate effect
    response.cookies.delete('access_token')
    response.cookies.delete('refresh_token')

    return response

  } catch (error) {
    console.error('Logout error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
} 