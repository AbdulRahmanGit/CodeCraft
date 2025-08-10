import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/supabase'

function normalizeTestCases(raw: any): any[] {
  try {
    const v = typeof raw === 'string' ? JSON.parse(raw) : raw
    if (Array.isArray(v)) return v
    if (v && Array.isArray(v.test_cases)) return v.test_cases
    if (v && Array.isArray(v.testCases)) return v.testCases
    return []
  } catch {
    return []
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const challengeId = parseInt(params.id)
    
    if (isNaN(challengeId)) {
      return NextResponse.json(
        { success: false, error: 'Invalid challenge ID' },
        { status: 400 }
      )
    }

    const challenge = await db.getChallenge(challengeId)
    
    if (!challenge) {
      return NextResponse.json(
        { success: false, error: 'Challenge not found' },
        { status: 404 }
      )
    }

    const testCases = normalizeTestCases(challenge.test_cases)

    // Transform the data to match our frontend expectations
    const transformedChallenge = {
      id: challenge.id,
      title: challenge.title,
      description: challenge.description,
      domain: challenge.domain,
      difficulty: challenge.difficulty,
      timeLimit: (challenge as any).time_limit || 300,
      points: 100, // Default points
      instructions: challenge.instructions || [],
      starterCode: challenge.starter_code || '',
      testCases,
      expectedOutput: challenge.expected_output || ''
    }

    return NextResponse.json({
      success: true,
      data: transformedChallenge
    })

  } catch (error) {
    console.error('Error fetching challenge:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch challenge' },
      { status: 500 }
    )
  }
} 