"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { useAuth } from '@/lib/hooks'
import { 
  Code, 
  Target, 
  Trophy, 
  TrendingUp, 
  Calendar,
  Clock,
  Award,
  CheckCircle,
  Play,
  Users,
  BookOpen,
  Zap
} from 'lucide-react'

interface UserStats {
  totalChallenges: number
  completedChallenges: number
  totalPoints: number
  averageScore: number
  currentStreak: number
  totalTimeSpent: number
}

interface DomainProgress {
  domain: string
  name: string
  icon: string
  totalChallenges: number
  completedChallenges: number
  averageScore: number
  color: string
}

export default function DashboardContent() {
  const router = useRouter()
  const { user } = useAuth()
  const [userStats, setUserStats] = useState<UserStats>({
    totalChallenges: 0,
    completedChallenges: 0,
    totalPoints: 0,
    averageScore: 0,
    currentStreak: 0,
    totalTimeSpent: 0
  })
  const [domainProgress, setDomainProgress] = useState<DomainProgress[]>([])
  const [recentSubmissions, setRecentSubmissions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      fetchDashboardData()
    }
  }, [user])

  const fetchDashboardData = async () => {
    try {
      // Fetch user progress
      const progressResponse = await fetch(`/api/progress?user_id=${user?.id}`)
      const progressData = await progressResponse.json()
      
      // Fetch recent submissions
      const submissionsResponse = await fetch(`/api/submissions?user_id=${user?.id}`)
      const submissionsData = await submissionsResponse.json()
      
      // Fetch challenges for each domain
      const domains = ['qea', 'fullstack']
      const domainStats = await Promise.all(
        domains.map(async (domain) => {
          const challengesResponse = await fetch(`/api/challenges?domain=${domain}`)
          const challengesData = await challengesResponse.json()
          const challenges = challengesData.success ? challengesData.data : []
          
          const domainProgress = progressData.success 
            ? progressData.data.filter((p: any) => 
                challenges.some((c: any) => c.id === p.challenge_id && c.domain === domain)
              )
            : []
          
          return {
            domain,
            name: getDomainName(domain),
            icon: getDomainIcon(domain),
            totalChallenges: challenges.length,
            completedChallenges: domainProgress.filter((p: any) => p.completed).length,
            averageScore: domainProgress.length > 0 
              ? Math.round(domainProgress.reduce((sum: number, p: any) => sum + (p.best_score || 0), 0) / domainProgress.length)
              : 0,
            color: getDomainColor(domain)
          }
        })
      )

      // Calculate overall stats
      const allProgress = progressData.success ? progressData.data : []
      const totalChallenges = domainStats.reduce((sum, domain) => sum + domain.totalChallenges, 0)
      const completedChallenges = allProgress.filter((p: any) => p.completed).length
      const totalPoints = allProgress.reduce((sum: number, p: any) => sum + (p.best_score || 0), 0)
      const averageScore = allProgress.length > 0 ? Math.round(totalPoints / allProgress.length) : 0

      setUserStats({
        totalChallenges,
        completedChallenges,
        totalPoints,
        averageScore,
        currentStreak: 3, // Mock data for now
        totalTimeSpent: 0 // Mock data for now
      })
      
      setDomainProgress(domainStats)
      setRecentSubmissions(submissionsData.success ? submissionsData.data.slice(0, 5) : [])
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getDomainName = (domain: string) => {
    switch (domain) {
      case 'qea': return 'Quality Engineering & Automation'
      case 'fullstack': return 'Full Stack Development'
      default: return domain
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

  const getDomainColor = (domain: string) => {
    switch (domain) {
      case 'qea': return 'from-purple-500 to-pink-500'
      case 'fullstack': return 'from-blue-500 to-cyan-500'
      case 'cloud': return 'from-indigo-500 to-purple-500'
      case 'security': return 'from-red-500 to-orange-500'
      case 'devops': return 'from-green-500 to-teal-500'
      default: return 'from-gray-500 to-gray-600'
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Welcome Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            Welcome back, {user?.name || 'Coder'}! 👋
          </h1>
          <p className="text-xl text-gray-300">
            Continue your learning journey with hands-on challenges
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white/10 backdrop-blur-sm border-white/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Total Challenges</p>
                  <p className="text-2xl font-bold text-white">{userStats.totalChallenges}</p>
                </div>
                <Target className="h-8 w-8 text-blue-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur-sm border-white/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Completed</p>
                  <p className="text-2xl font-bold text-white">{userStats.completedChallenges}</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-400" />
              </div>
              <Progress 
                value={(userStats.completedChallenges / userStats.totalChallenges) * 100} 
                className="mt-4"
              />
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur-sm border-white/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Total Points</p>
                  <p className="text-2xl font-bold text-white">{userStats.totalPoints}</p>
                </div>
                <Trophy className="h-8 w-8 text-yellow-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur-sm border-white/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Average Score</p>
                  <p className="text-2xl font-bold text-white">{userStats.averageScore}%</p>
                </div>
                <TrendingUp className="h-8 w-8 text-purple-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Learning Domains */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
            <BookOpen className="h-6 w-6 mr-3" />
            Learning Domains
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {domainProgress.map((domain) => (
              <Card 
                key={domain.domain}
                className="bg-white/10 backdrop-blur-sm border-white/20 hover:bg-white/15 transition-all duration-300 cursor-pointer"
                onClick={() => router.push(`/challenges/${domain.domain}`)}
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <span className="text-3xl">{domain.icon}</span>
                      <div>
                        <CardTitle className="text-white">{domain.name}</CardTitle>
                        <CardDescription className="text-gray-300">
                          {domain.completedChallenges}/{domain.totalChallenges} completed
                        </CardDescription>
                      </div>
                    </div>
                    <Play className="h-5 w-5 text-gray-400" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-400">Progress</span>
                      <span className="text-white font-medium">
                        {domain.totalChallenges > 0 
                          ? Math.round((domain.completedChallenges / domain.totalChallenges) * 100)
                          : 0}%
                      </span>
                    </div>
                    <Progress 
                      value={domain.totalChallenges > 0 
                        ? (domain.completedChallenges / domain.totalChallenges) * 100 
                        : 0} 
                    />
                    
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-400">Avg Score</span>
                      <span className="text-white font-medium">{domain.averageScore}%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Recent Submissions */}
          <Card className="bg-white/10 backdrop-blur-sm border-white/20">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <Zap className="h-5 w-5 mr-2" />
                Recent Submissions
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recentSubmissions.length > 0 ? (
                <div className="space-y-4">
                  {recentSubmissions.map((submission) => (
                    <div key={submission.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-lg ${
                          submission.status === 'completed' ? 'bg-green-500/20' : 'bg-red-500/20'
                        }`}>
                          {submission.status === 'completed' ? (
                            <CheckCircle className="h-4 w-4 text-green-400" />
                          ) : (
                            <Clock className="h-4 w-4 text-red-400" />
                          )}
                        </div>
                        <div>
                          <p className="text-white font-medium">Challenge #{submission.challenge_id}</p>
                          <p className="text-gray-400 text-sm">{submission.language}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-white font-medium">{submission.score}%</p>
                        <p className="text-gray-400 text-xs">{submission.execution_time}ms</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Code className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-400">No submissions yet</p>
                  <p className="text-gray-500 text-sm">Start your first challenge!</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="bg-white/10 backdrop-blur-sm border-white/20">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <Play className="h-5 w-5 mr-2" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Button 
                  onClick={() => router.push('/code-editor')}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <Code className="h-4 w-4 mr-2" />
                  Open Code Editor
                </Button>
                
                <Button 
                  onClick={() => router.push('/challenges/qea')}
                  variant="outline"
                  className="w-full border-white/20 text-white hover:bg-white/10"
                >
                  <Target className="h-4 w-4 mr-2" />
                  QEA Challenges
                </Button>
                
                <Button 
                  onClick={() => router.push('/challenges/fullstack')}
                  variant="outline"
                  className="w-full border-white/20 text-white hover:bg-white/10"
                >
                  <Users className="h-4 w-4 mr-2" />
                  Full Stack Challenges
                </Button>
                
                <Button 
                  onClick={() => router.push('/challenges/cloud')}
                  variant="outline"
                  className="w-full border-white/20 text-white hover:bg-white/10"
                >
                  <Award className="h-4 w-4 mr-2" />
                  Cloud Challenges
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
} 