"use client"

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAuth } from '@/lib/hooks'
import EnhancedMonacoEditor from '@/components/enhanced-monaco-editor'
import { 
  ArrowLeft, 
  Play, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Target,
  Lightbulb,
  Trophy,
  AlertCircle,
  RotateCcw,
  Eye,
  EyeOff
} from 'lucide-react'

interface Challenge {
  id: number
  title: string
  description: string
  domain: string
  difficulty: 'easy' | 'medium' | 'hard'
  instructions: string[]
  starterCode: string
  testCases: any[]
  expectedOutput: string
  timeLimit: number
  points: number
}

interface TestResult {
  testCase: number
  input: string
  expected: string
  actual: string
  passed: boolean
  executionTime: number
  errorMessage?: string
}

interface AssessmentResult {
  results: TestResult[]
  totalScore: number
  averageScore: number
  passedTests: number
  totalTests: number
  executionTime: number
  memoryUsed: number
}

export default function ChallengeViewPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const challengeId = parseInt(params.id as string)
  
  const [challenge, setChallenge] = useState<Challenge | null>(null)
  const [loading, setLoading] = useState(true)
  const [code, setCode] = useState('')
  const [language, setLanguage] = useState('python')
  const [isExecuting, setIsExecuting] = useState(false)
  const [assessmentResult, setAssessmentResult] = useState<AssessmentResult | null>(null)
  const [showSolution, setShowSolution] = useState(false)
  const [userProgress, setUserProgress] = useState<any>(null)
  const [activeTab, setActiveTab] = useState('problem')

  useEffect(() => {
    fetchChallenge()
    if (user) {
      fetchUserProgress()
    }
  }, [challengeId, user])

  const fetchChallenge = async () => {
    try {
      const response = await fetch(`/api/challenges/${challengeId}`)
      const data = await response.json()
      if (data.success) {
        setChallenge(data.data)
        setCode(data.data.starterCode || '')
      }
    } catch (error) {
      console.error('Failed to fetch challenge:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchUserProgress = async () => {
    if (!user) return
    try {
      const response = await fetch(`/api/progress?user_id=${user.id}&challenge_id=${challengeId}`)
      const data = await response.json()
      if (data.success && data.data.length > 0) {
        setUserProgress(data.data[0])
      }
    } catch (error) {
      console.error('Failed to fetch progress:', error)
    }
  }

  const executeCode = async () => {
    if (!challenge || isExecuting) return

    setIsExecuting(true)
    setAssessmentResult(null)

    try {
      const response = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user?.id,
          challenge_id: challengeId,
          code,
          language,
          test_cases: challenge.testCases
        })
      })

      const data = await response.json()
      
      if (data.success) {
        setAssessmentResult(data.data)
        
        // Update progress
        if (user) {
          await updateProgress(data.data.averageScore)
        }
      } else {
        throw new Error(data.error || 'Execution failed')
      }
    } catch (error) {
      console.error('Execution error:', error)
      setAssessmentResult({
        results: [],
        totalScore: 0,
        averageScore: 0,
        passedTests: 0,
        totalTests: 0,
        executionTime: 0,
        memoryUsed: 0
      })
    } finally {
      setIsExecuting(false)
    }
  }

  const updateProgress = async (score: number) => {
    if (!user) return
    
    try {
      await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.id,
          challenge_id: challengeId,
          completed: score >= 80, // Mark as completed if score >= 80%
          attempts: (userProgress?.attempts || 0) + 1,
          best_score: Math.max(score, userProgress?.bestScore || 0)
        })
      })
      
      // Refresh progress
      fetchUserProgress()
    } catch (error) {
      console.error('Failed to update progress:', error)
    }
  }

  const resetCode = () => {
    setCode(challenge?.starterCode || '')
    setAssessmentResult(null)
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800 border-green-200'
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'hard': return 'bg-red-100 text-red-800 border-red-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading challenge...</p>
        </div>
      </div>
    )
  }

  if (!challenge) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-16 w-16 text-red-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">Challenge Not Found</h3>
          <p className="text-gray-400">The challenge you're looking for doesn't exist.</p>
          <Button 
            onClick={() => router.push('/dashboard')}
            className="mt-4 bg-blue-600 hover:bg-blue-700"
          >
            Back to Dashboard
          </Button>
        </div>
      </div>
    )
  }

  const isCompleted = userProgress?.completed
  const bestScore = userProgress?.bestScore || 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => router.push(`/challenges/${challenge.domain}`)}
            className="text-gray-400 hover:text-white mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Challenges
          </Button>
          
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">{challenge.title}</h1>
              <div className="flex items-center space-x-4">
                <Badge className={getDifficultyColor(challenge.difficulty)}>
                  {challenge.difficulty.charAt(0).toUpperCase() + challenge.difficulty.slice(1)}
                </Badge>
                <div className="flex items-center text-gray-400 text-sm">
                  <Clock className="h-3 w-3 mr-1" />
                  {challenge.timeLimit}s
                </div>
                <div className="flex items-center text-gray-400 text-sm">
                  <Trophy className="h-3 w-3 mr-1" />
                  {challenge.points} points
                </div>
                {isCompleted && (
                  <div className="flex items-center text-green-400 text-sm">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Completed
                  </div>
                )}
              </div>
            </div>
            
            {userProgress && (
              <div className="text-right">
                <p className="text-gray-400 text-sm">Best Score</p>
                <p className="text-2xl font-bold text-white">{bestScore}%</p>
                <p className="text-gray-400 text-xs">{userProgress.attempts || 0} attempts</p>
              </div>
            )}
          </div>
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Left Panel - Problem & Code */}
          <div className="space-y-6">
            {/* Problem Description */}
            <Card className="bg-white/10 backdrop-blur-sm border-white/20">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Target className="h-5 w-5 mr-2" />
                  Problem Description
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-300 mb-4">{challenge.description}</p>
                
                {challenge.instructions && challenge.instructions.length > 0 && (
                  <div className="mb-4">
                    <h4 className="text-white font-semibold mb-2">Instructions:</h4>
                    <ol className="list-decimal list-inside space-y-1 text-gray-300">
                      {challenge.instructions.map((instruction, index) => (
                        <li key={index}>{instruction}</li>
                      ))}
                    </ol>
                  </div>
                )}
                
                {challenge.expectedOutput && (
                  <div>
                    <h4 className="text-white font-semibold mb-2">Expected Output:</h4>
                    <div className="bg-gray-800 p-3 rounded-lg">
                      <pre className="text-green-400 text-sm">{challenge.expectedOutput}</pre>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Code Editor */}
            <Card className="bg-white/10 backdrop-blur-sm border-white/20">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-white">Code Editor</CardTitle>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={resetCode}
                      className="text-gray-400 hover:text-white"
                    >
                      <RotateCcw className="h-4 w-4 mr-1" />
                      Reset
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowSolution(!showSolution)}
                      className="text-gray-400 hover:text-white"
                    >
                      {showSolution ? <EyeOff className="h-4 w-4 mr-1" /> : <Eye className="h-4 w-4 mr-1" />}
                      {showSolution ? 'Hide' : 'Show'} Solution
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-96">
                                     <EnhancedMonacoEditor
                     initialCode={code}
                     language={language as any}
                     theme="vs-dark"
                     onCodeChange={setCode}
                     onSave={async () => true}
                     fileName={`challenge_${challengeId}.${language}`}
                     autoSave={false}
                     showMinimap={true}
                     fontSize={14}
                     lineNumbers={true}
                     wordWrap={true}
                     className="h-full w-full"
                   />
                </div>
                
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="bg-gray-800 text-white border border-gray-600 rounded px-3 py-1 text-sm"
                    >
                      <option value="python">Python</option>
                      <option value="javascript">JavaScript</option>
                      <option value="java">Java</option>
                      <option value="cpp">C++</option>
                    </select>
                  </div>
                  
                  <Button
                    onClick={executeCode}
                    disabled={isExecuting}
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    {isExecuting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Running...
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 mr-2" />
                        Run Tests
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Panel - Results & Test Cases */}
          <div className="space-y-6">
            {/* Test Results */}
            {assessmentResult && (
              <Card className="bg-white/10 backdrop-blur-sm border-white/20">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <CheckCircle className="h-5 w-5 mr-2" />
                    Test Results
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-400">Overall Score</span>
                      <span className="text-white font-bold">{assessmentResult.averageScore}%</span>
                    </div>
                    <Progress value={assessmentResult.averageScore} className="mb-4" />
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-400">Passed Tests:</span>
                        <span className="text-green-400 ml-2">{assessmentResult.passedTests}/{assessmentResult.totalTests}</span>
                      </div>
                      <div>
                        <span className="text-gray-400">Execution Time:</span>
                        <span className="text-blue-400 ml-2">{assessmentResult.executionTime}ms</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    {assessmentResult.results.map((result, index) => (
                      <div
                        key={index}
                        className={`p-3 rounded-lg border ${
                          result.passed 
                            ? 'bg-green-900/20 border-green-500/30' 
                            : 'bg-red-900/20 border-red-500/30'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-white font-medium">Test Case {result.testCase}</span>
                          {result.passed ? (
                            <CheckCircle className="h-4 w-4 text-green-400" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-400" />
                          )}
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 text-xs">
                          <div>
                            <span className="text-gray-400">Input:</span>
                            <pre className="text-white mt-1">{result.input}</pre>
                          </div>
                          <div>
                            <span className="text-gray-400">Expected:</span>
                            <pre className="text-green-400 mt-1">{result.expected}</pre>
                          </div>
                        </div>
                        
                        <div className="mt-2">
                          <span className="text-gray-400">Actual:</span>
                          <pre className={`mt-1 ${result.passed ? 'text-green-400' : 'text-red-400'}`}>
                            {result.actual || result.errorMessage || 'No output'}
                          </pre>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Test Cases Preview */}
            <Card className="bg-white/10 backdrop-blur-sm border-white/20">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Lightbulb className="h-5 w-5 mr-2" />
                  Test Cases ({challenge.testCases?.length || 0})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {challenge.testCases?.map((testCase, index) => (
                    <div key={index} className="p-3 bg-gray-800/50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-white font-medium">Test {index + 1}</span>
                        {assessmentResult?.results[index] && (
                          assessmentResult.results[index].passed ? (
                            <CheckCircle className="h-4 w-4 text-green-400" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-400" />
                          )
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-gray-400">Input:</span>
                          <pre className="text-white text-xs mt-1">{testCase.input}</pre>
                        </div>
                        <div>
                          <span className="text-gray-400">Expected:</span>
                          <pre className="text-green-400 text-xs mt-1">{testCase.expected}</pre>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
} 