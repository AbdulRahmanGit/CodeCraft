import { NextRequest, NextResponse } from 'next/server'
import { db, supabase } from '@/lib/supabase'
import { sendOtp, verifyOtp } from '@/lib/email-service'
import { ServerSessionManager } from '@/lib/server-session-manager'
import { randomInt } from 'crypto'

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json()

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      )
    }

    // Generate 6-digit OTP
    const otp = randomInt(100000, 999999).toString()
    
    // Store OTP in Supabase with expiration
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes
    
    try {
      if (supabase) {
        // Store OTP in Supabase
        const { error: otpError } = await supabase
          .from('otp_codes')
          .upsert({
            email,
            otp,
            expires_at: otpExpiry.toISOString(),
            created_at: new Date().toISOString()
          })
        
        if (otpError) {
          console.error('OTP storage error:', otpError)
        }
      }
      
      // Create or update user (handle existing user gracefully)
      try {
        await db.upsertUser({
          email,
          last_login: new Date().toISOString()
        })
      } catch (error) {
        console.error('Database upsert error:', error)
        // Continue anyway - fallback to mock
      }

      // Send OTP via backend SMTP service
      try {
        const backendResponse = await fetch('http://localhost:8000/api/otp/send', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email, otp }),
        });

        if (backendResponse.ok) {
          const backendResult = await backendResponse.json();
          console.log('📧 OTP sent successfully via backend SMTP');

          return NextResponse.json({
            message: 'OTP sent successfully',
            otp: backendResult.otp // Use the OTP from backend
          });
        } else {
          console.error('❌ Backend OTP sending failed:', backendResponse.status);
          return NextResponse.json(
            { error: 'Failed to send OTP' },
            { status: 500 }
          );
        }
      } catch (error) {
        console.error('❌ Backend communication error:', error);
        return NextResponse.json(
          { error: 'Failed to send OTP' },
          { status: 500 }
        );
      }

    } catch (error) {
      console.error('OTP storage error:', error)
      // Continue anyway - we can still try to send OTP
    }

    // Fallback response if we reach here
    return NextResponse.json(
      { message: 'OTP sent successfully' },
      { status: 200 }
    );

  } catch (error) {
    console.error('OTP generation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { email, otp } = await request.json()

    if (!email || !otp) {
      return NextResponse.json(
        { error: 'Email and OTP are required' },
        { status: 400 }
      )
    }

    // Verify OTP using backend service
    try {
      const backendResponse = await fetch('http://localhost:8000/api/otp/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, otp }),
      });

      if (!backendResponse.ok) {
        const errorData = await backendResponse.json();
        return NextResponse.json(
          { error: errorData.detail || 'Invalid or expired OTP' },
          { status: 400 }
        );
      }
      
      const verification = await backendResponse.json();
      console.log('✅ OTP verified successfully via backend');
    } catch (error) {
      console.error('❌ Backend verification error:', error);
      return NextResponse.json(
        { error: 'Failed to verify OTP' },
        { status: 500 }
      );
    }

    // Update user as verified
    let user;
    try {
      user = await db.getUserByEmail(email)
      
      if (!user) {
        return NextResponse.json(
          { error: 'User not found' },
          { status: 404 }
        )
      }

      await db.updateUser(user.id, { 
        last_login: new Date().toISOString()
      })
    } catch (error) {
      console.error('Database error:', error)
      return NextResponse.json(
        { error: 'Failed to verify OTP' },
        { status: 500 }
      )
    }

    // Create secure session with JWT tokens
    const sessionUser = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      verified: true
    }

    const { accessToken, refreshToken } = await ServerSessionManager.createSession(sessionUser)

    // Set secure cookies
    await ServerSessionManager.setSessionCookies(accessToken, refreshToken)

    // Create response with session data
    const response = NextResponse.json({
      message: 'OTP verified successfully',
      user: sessionUser,
      session: {
        user: sessionUser,
        issuedAt: Date.now(),
        expiresAt: Date.now() + (24 * 60 * 60 * 1000) // 24 hours
      },
      refreshToken
    })

    return response

  } catch (error) {
    console.error('OTP verification error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
} 