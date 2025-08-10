"use client"

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { useAuth } from '@/lib/hooks'
import { 
  Code, 
  Target, 
  Clock, 
  Star, 
  CheckCircle, 
  Play,
  TrendingUp,
  Award
} from 'lucide-react'

interface Challenge {
  id: number
  title: string
  description: string
  domain: string
  difficulty: 'easy' | 'medium' | 'hard'
  time_limit: number
  instructions: string[]
  starter_code: string
  test_cases: any[]
  expected_output: string
  tags: string[]
  hints: string[]
  completed?: boolean
  bestScore?: number
  attempts?: number
}

export default function DomainChallengesPage() {
  const params = useParams()
  const domain = params.domain as string
  const { user } = useAuth()
  const [challenges, setChallenges] = useState<Challenge[]>([])
  const [loading, setLoading] = useState(true)
  const [userProgress, setUserProgress] = useState<any>({})

  useEffect(() => {
    fetchChallenges()
    if (user) {
      fetchUserProgress()
    }
  }, [domain, user])

  const fetchChallenges = async () => {
    try {
      const response = await fetch(`/api/challenges?domain=${domain}`)
      const data = await response.json()
      if (data.success) {
        setChallenges(data.data)
      }
    } catch (error) {
      console.error('Failed to fetch challenges:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchUserProgress = async () => {
    if (!user) return
    try {
      const response = await fetch(`/api/progress?user_id=${user.id}`)
      const data = await response.json()
      if (data.success) {
        const progressMap: Record<number, any> = {}
        data.data.forEach((item: any) => {
          progressMap[item.challenge_id] = item
        })
        setUserProgress(progressMap)
      }
    } catch (error) {
      console.error('Failed to fetch progress:', error)
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800 border-green-200'
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'hard': return 'bg-red-100 text-red-800 border-red-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getDomainIcon = (domain: string) => {
    switch (domain) {
      case 'qea': return '🧪'
      case 'fullstack': return '🌐'
      case 'cloud': return '☁️'
      case 'security': return '🔒'
      case 'devops': return '⚙️'
      default: return '💻'
    }
  }

  const getDomainName = (domain: string) => {
    switch (domain) {
      case 'qea': return 'Quality Engineering & Automation'
      case 'fullstack': return 'Full Stack Development'
      default: return domain
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading challenges...</p>
        </div>
      </div>
    )
  }

  const completedChallenges = challenges.filter(c => userProgress[c.id]?.completed).length
  const totalPoints = challenges.reduce((sum, c) => sum + (userProgress[c.id]?.bestScore || 0), 0)

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <span className="text-4xl mr-3">{getDomainIcon(domain)}</span>
            <h1 className="text-4xl font-bold text-white">{getDomainName(domain)}</h1>
          </div>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Master {getDomainName(domain)} with hands-on challenges and real-world scenarios
          </p>
        </div>

        {/* Progress Overview */}
        {user && (
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <Card className="bg-white/10 backdrop-blur-sm border-white/20">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Completed</p>
                    <p className="text-2xl font-bold text-white">{completedChallenges}/{challenges.length}</p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-green-400" />
                </div>
                <Progress 
                  value={(completedChallenges / challenges.length) * 100} 
                  className="mt-4"
                />
              </CardContent>
            </Card>

            <Card className="bg-white/10 backdrop-blur-sm border-white/20">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Total Points</p>
                    <p className="text-2xl font-bold text-white">{totalPoints}</p>
                  </div>
                  <Award className="h-8 w-8 text-yellow-400" />
                </div>
                <p className="text-gray-400 text-sm mt-2">Earned from challenges</p>
              </CardContent>
            </Card>

            <Card className="bg-white/10 backdrop-blur-sm border-white/20">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Average Score</p>
                    <p className="text-2xl font-bold text-white">
                      {completedChallenges > 0 ? Math.round(totalPoints / completedChallenges) : 0}%
                    </p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-blue-400" />
                </div>
                <p className="text-gray-400 text-sm mt-2">Performance across challenges</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Challenges Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {challenges.map((challenge) => {
            const progress = userProgress[challenge.id]
            const isCompleted = progress?.completed
            
            return (
              <Card 
                key={challenge.id} 
                className={`bg-white/10 backdrop-blur-sm border-white/20 hover:bg-white/15 transition-all duration-300 ${
                  isCompleted ? 'ring-2 ring-green-500/50' : ''
                }`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-white text-lg">{challenge.title}</CardTitle>
                      <div className="flex items-center space-x-2 mt-2">
                        <Badge className={getDifficultyColor(challenge.difficulty)}>
                          {challenge.difficulty.charAt(0).toUpperCase() + challenge.difficulty.slice(1)}
                        </Badge>
                        <div className="flex items-center text-gray-400 text-sm">
                          <Clock className="h-3 w-3 mr-1" />
                          {challenge.time_limit}s
                        </div>
                        <div className="flex items-center text-gray-400 text-sm">
                          <Star className="h-3 w-3 mr-1" />
                          {challenge.difficulty === 'easy' ? 10 : challenge.difficulty === 'medium' ? 20 : 30} pts
                        </div>
                      </div>
                    </div>
                    {isCompleted && (
                      <CheckCircle className="h-6 w-6 text-green-400 flex-shrink-0" />
                    )}
                  </div>
                </CardHeader>
                
                <CardContent>
                  <CardDescription className="text-gray-300 mb-4">
                    {challenge.description}
                  </CardDescription>
                  
                  {progress && (
                    <div className="mb-4 p-3 bg-white/5 rounded-lg">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-400">Best Score:</span>
                        <span className="text-white font-medium">{progress.bestScore || 0}%</span>
                      </div>
                      <div className="flex items-center justify-between text-sm mt-1">
                        <span className="text-gray-400">Attempts:</span>
                        <span className="text-white font-medium">{progress.attempts || 0}</span>
                      </div>
                    </div>
                  )}
                  
                  <Button 
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                    onClick={() => window.location.href = `/challenges/view/${challenge.id}`}
                  >
                    <Play className="h-4 w-4 mr-2" />
                    {isCompleted ? 'Review Solution' : 'Start Challenge'}
                  </Button>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {challenges.length === 0 && (
          <div className="text-center py-12">
            <Code className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No Challenges Available</h3>
            <p className="text-gray-400">Challenges for this domain are coming soon!</p>
          </div>
        )}
      </div>
    </div>
  )
} 