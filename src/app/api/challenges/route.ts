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

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const domain = searchParams.get('domain')
    const difficulty = searchParams.get('difficulty')

    const challenges = await db.getChallenges(domain || undefined, difficulty || undefined)

    // Transform the data to match our frontend expectations
    const transformedChallenges = challenges.map((challenge: any) => ({
      id: challenge.id,
      title: challenge.title,
      description: challenge.description,
      domain: challenge.domain,
      difficulty: challenge.difficulty,
      timeLimit: challenge.time_limit || 300,
      points: 100, // Default points
      instructions: challenge.instructions || [],
      starterCode: challenge.starter_code || '',
      testCases: normalizeTestCases(challenge.test_cases),
      expectedOutput: challenge.expected_output || ''
    }))

    return NextResponse.json({
      success: true,
      data: transformedChallenges
    })

  } catch (error) {
    console.error('Error fetching challenges:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch challenges' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    const newChallenge = await db.createChallenge({
      title: body.title,
      description: body.description,
      domain: body.domain,
      difficulty: body.difficulty,
      time_limit: body.timeLimit,
      instructions: body.instructions,
      starter_code: body.starterCode,
      test_cases: body.testCases,
      expected_output: body.expectedOutput
    })

    return NextResponse.json({
      success: true,
      data: newChallenge
    })

  } catch (error) {
    console.error('Error creating challenge:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create challenge' },
      { status: 500 }
    )
  }
} 