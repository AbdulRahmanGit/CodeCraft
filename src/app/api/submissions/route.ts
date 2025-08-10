import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/supabase'
import { backendAPI } from '@/lib/backend'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { user_id, challenge_id, code, language, test_cases } = body

    if (!user_id || !challenge_id || !code || !language) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Get the challenge to access test cases
    const challenge = await db.getChallenge(challenge_id)
    if (!challenge) {
      return NextResponse.json(
        { success: false, error: 'Challenge not found' },
        { status: 404 }
      )
    }

    // Use test cases from challenge if not provided
    const testCasesToRun = test_cases || challenge.test_cases || []

    // Execute code with test cases
    const executionResult = await backendAPI.executeCode({
      code,
      language,
      test_cases: testCasesToRun
    })

    // Process test results
    const results = []
    let totalScore = 0
    let passedTests = 0

    if (executionResult.test_results && executionResult.test_results.length > 0) {
      for (let i = 0; i < executionResult.test_results.length; i++) {
        const testResult = executionResult.test_results[i]
        const testCase = testCasesToRun[i] || {}
        
        const passed = testResult.status === 'passed'
        const score = passed ? 100 : 0
        
        if (passed) passedTests++
        totalScore += score

        results.push({
          testCase: i + 1,
          input: testCase.input || '',
          expected: testCase.expected || '',
          actual: testResult.output || '',
          passed,
          score,
          executionTime: executionResult.execution_time || 0,
          errorMessage: undefined
        })
      }
    }

    const averageScore = results.length > 0 ? totalScore / results.length : 0

    // Create assessment result
    const assessmentResult = {
      results,
      totalScore,
      averageScore,
      passedTests,
      totalTests: results.length,
      executionTime: executionResult.execution_time || 0,
      memoryUsed: executionResult.memory_used || 0
    }

    // Save submission to database
    const submission = await db.createSubmission({
      user_id,
      challenge_id,
      code,
      language,
      status: executionResult.status === 'completed' ? 'completed' : 'failed',
      score: Math.round(averageScore),
      execution_time: executionResult.execution_time || 0,
      memory_used: executionResult.memory_used || 0,
      output: executionResult.output || '',
      error_message: executionResult.error || undefined
    })

    return NextResponse.json({
      success: true,
      data: assessmentResult,
      submission
    })

  } catch (error) {
    console.error('Error processing submission:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to process submission' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('user_id')

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'user_id parameter is required' },
        { status: 400 }
      )
    }

    const submissions = await db.getUserSubmissions(parseInt(userId))

    return NextResponse.json({
      success: true,
      data: submissions
    })

  } catch (error) {
    console.error('Error fetching submissions:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch submissions' },
      { status: 500 }
    )
  }
} 