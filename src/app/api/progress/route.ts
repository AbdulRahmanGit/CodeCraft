import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('user_id')
    const challengeId = searchParams.get('challenge_id')

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'user_id parameter is required' },
        { status: 400 }
      )
    }

    let progress
    if (challengeId) {
      // Get specific challenge progress
      const allProgress = await db.getUserProgress(parseInt(userId))
      progress = allProgress.filter(p => p.challenge_id === parseInt(challengeId))
    } else {
      // Get all progress for user
      progress = await db.getUserProgress(parseInt(userId))
    }

    return NextResponse.json({
      success: true,
      data: progress
    })

  } catch (error) {
    console.error('Error fetching progress:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch progress' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { user_id, challenge_id, completed, attempts, best_score } = body

    if (!user_id || !challenge_id) {
      return NextResponse.json(
        { success: false, error: 'user_id and challenge_id are required' },
        { status: 400 }
      )
    }

    const progressData = {
      user_id: parseInt(user_id),
      challenge_id: parseInt(challenge_id),
      completed: completed || false,
      attempts: attempts || 1,
      best_score: best_score || 0,
      completed_at: completed ? new Date().toISOString() : undefined
    }

    const progress = await db.updateProgress(progressData)

    return NextResponse.json({
      success: true,
      data: progress
    })

  } catch (error) {
    console.error('Error updating progress:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update progress' },
      { status: 500 }
    )
  }
} 