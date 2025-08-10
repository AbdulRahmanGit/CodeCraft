// Conditional Supabase import to prevent build errors
let supabase: any = null
let isRealSupabase = false

try {
  const { createClient } = require('@supabase/supabase-js')
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co'
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key'

  // Check if we're using real Supabase
  isRealSupabase = supabaseUrl !== 'https://placeholder.supabase.co' && supabaseAnonKey !== 'placeholder-key'

  // Create the Supabase client only if we have real credentials
  if (isRealSupabase) {
    supabase = createClient(supabaseUrl, supabaseAnonKey)
  }
} catch (error) {
  console.warn('Supabase not available, using mock data:', error)
  isRealSupabase = false
  supabase = null
}

export { supabase, isRealSupabase }

// Mock data generator
function getMockData(table: string, filterValue?: any) {
  switch (table) {
    case 'users':
      return [
        { id: 1, email: 'student@example.com', name: 'Test Student', role: 'student', domain_preference: 'qea' },
        { id: 2, email: 'mentor@example.com', name: 'Test Mentor', role: 'mentor', domain_preference: 'fullstack' }
      ]
    case 'challenges':
      return [
        { 
          id: 1, 
          title: 'Basic Unit Test', 
          description: 'Write a unit test for a simple function',
          domain: 'qea',
          difficulty: 'easy',
          instructions: ['Create a test function', 'Assert expected output'],
          starter_code: 'def add(a, b):\n    return a + b\n\ndef test_add():\n    # Your test here\n    pass',
          test_cases: [{ input: [2, 3], expected: 5 }],
          expected_output: 'All tests passed',
          time_limit: 300,
          created_at: new Date().toISOString()
        },
        { 
          id: 2, 
          title: 'Web Element Locators', 
          description: 'Practice finding elements using different locator strategies in Selenium WebDriver',
          domain: 'qea',
          difficulty: 'medium',
          instructions: ['Use different locator strategies (ID, Class, XPath, CSS)', 'Create reusable element locators'],
          starter_code: '// Write your locator code here\nclass LoginPage {\n  // Define locators for username, password, and login button\n}',
          test_cases: [{ input: 'id=username', expected: 'found' }],
          expected_output: 'All elements should be located successfully',
          time_limit: 600,
          created_at: new Date().toISOString()
        },
        { 
          id: 3, 
          title: 'API Testing with Postman', 
          description: 'Test REST API endpoints using Postman',
          domain: 'qea',
          difficulty: 'hard',
          instructions: ['Create Postman collection', 'Write test scripts', 'Validate responses'],
          starter_code: '// Postman test script\npm.test("Status code is 200", function () {\n    pm.response.to.have.status(200);\n});',
          test_cases: [{ input: 'GET /api/users', expected: '200' }],
          expected_output: 'All API tests should pass',
          time_limit: 900,
          created_at: new Date().toISOString()
        },
        { 
          id: 4, 
          title: 'Todo App Frontend', 
          description: 'Build a simple todo application using React',
          domain: 'fullstack',
          difficulty: 'easy',
          instructions: ['Create a React component for todo list', 'Implement add new todo functionality'],
          starter_code: '// Write your React component here\nfunction TodoApp() {\n  // State management\n  // Add todo function\n}',
          test_cases: [{ input: 'Buy groceries', expected: 'todo added' }],
          expected_output: 'Todo app should work with all CRUD operations',
          time_limit: 600,
          created_at: new Date().toISOString()
        },
        { 
          id: 5, 
          title: 'REST API Development', 
          description: 'Create a REST API with Node.js and Express',
          domain: 'fullstack',
          difficulty: 'medium',
          instructions: ['Set up Express server', 'Create CRUD endpoints for posts'],
          starter_code: 'const express = require("express");\nconst app = express();\n\n// Define your routes here\n// GET /posts\n// POST /posts',
          test_cases: [{ input: 'GET /posts', expected: '200' }],
          expected_output: 'API should handle all CRUD operations successfully',
          time_limit: 900,
          created_at: new Date().toISOString()
        },
        { 
          id: 6, 
          title: 'Database Integration', 
          description: 'Integrate PostgreSQL database with your application',
          domain: 'fullstack',
          difficulty: 'hard',
          instructions: ['Set up database connection', 'Create migrations', 'Implement ORM'],
          starter_code: '// Database connection\nconst { Pool } = require("pg");\nconst pool = new Pool({\n  // Your connection config\n});',
          test_cases: [{ input: 'SELECT * FROM users', expected: 'data returned' }],
          expected_output: 'Database operations should work correctly',
          time_limit: 1200,
          created_at: new Date().toISOString()
        }
      ]
    case 'submissions':
      return [
        { 
          id: 1, 
          user_id: 1, 
          challenge_id: 1, 
          code: 'def add(a, b):\n    return a + b\n\ndef test_add():\n    assert add(2, 3) == 5',
          language: 'python',
          status: 'completed',
          score: 100,
          execution_time: 50,
          memory_used: 1024,
          output: 'All tests passed',
          error_message: null,
          submitted_at: new Date().toISOString()
        }
      ]
    default:
      return []
  }
}

// Database types
export interface User {
  id: number
  email: string
  name: string
  role: 'student' | 'mentor' | 'admin'
  domain_preference: string
  created_at: string
  last_login: string
}

export interface Challenge {
  id: number
  title: string
  description: string
  domain: 'qea' | 'fullstack' | 'cloud' | 'security' | 'devops'
  difficulty: 'easy' | 'medium' | 'hard'
  instructions: string[]
  starter_code: string
  test_cases: any
  expected_output: string
  time_limit: number
  created_at: string
}

export interface Submission {
  id: number
  user_id: number
  challenge_id: number
  code: string
  language: string
  status: 'pending' | 'running' | 'completed' | 'failed'
  score: number
  execution_time: number
  memory_used: number
  output: string
  error_message: string
  submitted_at: string
}

export interface UserProgress {
  user_id: number
  challenge_id: number
  completed: boolean
  attempts: number
  best_score: number
  completed_at: string
}

// Database operations
export const db = {
  // User operations
  async createUser(userData: Partial<User>): Promise<User> {
    try {
      if (isRealSupabase && supabase) {
        const { data, error } = await supabase
          .from('users')
          .insert(userData)
          .select()
          .single()
        
        if (error) throw error
        return data
      }
    } catch (error) {
      console.warn('Supabase createUser failed, using mock:', error)
    }
    
    // Mock implementation
    const mockUser = {
      id: Math.floor(Math.random() * 1000),
      ...userData,
      created_at: new Date().toISOString(),
      last_login: new Date().toISOString()
    } as User
    return mockUser
  },

  // Upsert user (create or update if exists)
  async upsertUser(userData: Partial<User>): Promise<User> {
    try {
      if (isRealSupabase && supabase && userData.email) {
        // Use PostgreSQL's native UPSERT (INSERT ... ON CONFLICT)
        const { data, error } = await supabase
          .from('users')
          .upsert({
            ...userData,
            created_at: new Date().toISOString(),
            last_login: new Date().toISOString()
          }, {
            onConflict: 'email',
            ignoreDuplicates: false
          })
          .select()
          .single()
        
        if (error) throw error
        return data
      }
    } catch (error) {
      console.warn('Supabase native upsert failed, trying manual approach:', error)
      
      // Fallback to manual check-and-update
      try {
        if (isRealSupabase && supabase && userData.email) {
          const existingUser = await this.getUserByEmail(userData.email)
          
          if (existingUser) {
            // Update existing user
            const { data, error } = await supabase
              .from('users')
              .update({
                ...userData,
                last_login: new Date().toISOString()
              })
              .eq('email', userData.email)
              .select()
              .single()
            
            if (error) throw error
            return data
          } else {
            // Create new user
            const { data, error } = await supabase
              .from('users')
              .insert({
                ...userData,
                created_at: new Date().toISOString(),
                last_login: new Date().toISOString()
              })
              .select()
              .single()
            
            if (error) throw error
            return data
          }
        }
      } catch (fallbackError) {
        console.warn('Manual upsert also failed, using mock:', fallbackError)
      }
    }
    
    // Mock implementation
    const mockUser = {
      id: Math.floor(Math.random() * 1000),
      ...userData,
      created_at: new Date().toISOString(),
      last_login: new Date().toISOString()
    } as User
    return mockUser
  },

  async getUserByEmail(email: string): Promise<User | null> {
    try {
      if (isRealSupabase && supabase) {
        const { data, error } = await supabase
          .from('users')
          .select()
          .eq('email', email)
          .single()
        
        if (error) return null
        return data
      }
    } catch (error) {
      console.warn('Supabase getUserByEmail failed, using mock:', error)
    }
    
    // Mock implementation
    const mockData = getMockData('users') as User[]
    return mockData.find(user => user.email === email) || null
  },

  async updateUser(id: number, updates: Partial<User>): Promise<User> {
    try {
      if (isRealSupabase && supabase) {
        const { data, error } = await supabase
          .from('users')
          .update(updates)
          .eq('id', id)
          .select()
          .single()
        
        if (error) throw error
        return data
      }
    } catch (error) {
      console.warn('Supabase updateUser failed, using mock:', error)
    }
    
    // Mock implementation
    const mockData = getMockData('users') as User[]
    const user = mockData.find(u => u.id === id)
    if (!user) throw new Error('User not found')
    return { ...user, ...updates }
  },

  // Challenge operations
  async getChallenges(domain?: string, difficulty?: string): Promise<Challenge[]> {
    try {
      if (isRealSupabase && supabase) {
        let query = supabase.from('challenges').select()
        
        if (domain) query = query.eq('domain', domain)
        if (difficulty) query = query.eq('difficulty', difficulty)
        
        const { data, error } = await query.order('created_at', { ascending: false })
        
        if (error) throw error
        return data || []
      }
    } catch (error) {
      console.warn('Supabase getChallenges failed, using mock:', error)
    }
    
    // Mock implementation
    const mockData = getMockData('challenges') as Challenge[]
    return mockData.filter(challenge => 
      (!domain || challenge.domain === domain) && 
      (!difficulty || challenge.difficulty === difficulty)
    )
  },

  async getChallenge(id: number): Promise<Challenge | null> {
    if (isRealSupabase && supabase) {
      const { data, error } = await supabase
        .from('challenges')
        .select()
        .eq('id', id)
        .single()
      
      if (error) return null
      return data
    } else {
      // Mock implementation
      const mockData = getMockData('challenges') as Challenge[]
      return mockData.find(challenge => challenge.id === id) || null
    }
  },

  async createChallenge(challengeData: Partial<Challenge>): Promise<Challenge> {
    if (isRealSupabase && supabase) {
      const { data, error } = await supabase
        .from('challenges')
        .insert(challengeData)
        .select()
        .single()
      
      if (error) throw error
      return data
    } else {
      // Mock implementation
      const mockChallenge = {
        id: Math.floor(Math.random() * 1000),
        ...challengeData,
        created_at: new Date().toISOString()
      } as Challenge
      return mockChallenge
    }
  },

  // Submission operations
  async createSubmission(submissionData: Partial<Submission>): Promise<Submission> {
    if (isRealSupabase && supabase) {
      const { data, error } = await supabase
        .from('submissions')
        .insert(submissionData)
        .select()
        .single()
      
      if (error) throw error
      return data
    } else {
      // Mock implementation
      const mockSubmission = {
        id: Math.floor(Math.random() * 1000),
        ...submissionData,
        submitted_at: new Date().toISOString()
      } as Submission
      return mockSubmission
    }
  },

  async updateSubmission(id: number, updates: Partial<Submission>): Promise<Submission> {
    if (isRealSupabase && supabase) {
      const { data, error } = await supabase
        .from('submissions')
        .update(updates)
        .eq('id', id)
        .select()
        .single()
      
      if (error) throw error
      return data
    } else {
      // Mock implementation
      const mockData = getMockData('submissions') as unknown as Submission[]
      const submission = mockData.find(s => s.id === id)
      if (!submission) throw new Error('Submission not found')
      return { ...submission, ...updates }
    }
  },

  async getUserSubmissions(userId: number): Promise<Submission[]> {
    if (isRealSupabase && supabase) {
      const { data, error } = await supabase
        .from('submissions')
        .select()
        .eq('user_id', userId)
        .order('submitted_at', { ascending: false })
      
      if (error) throw error
      return data || []
    } else {
      // Mock implementation
      const mockData = getMockData('submissions') as unknown as Submission[]
      return mockData.filter(submission => submission.user_id === userId)
    }
  },

  // Progress operations
  async getUserProgress(userId: number): Promise<UserProgress[]> {
    if (isRealSupabase && supabase) {
      const { data, error } = await supabase
        .from('user_progress')
        .select()
        .eq('user_id', userId)
      
      if (error) throw error
      return data || []
    } else {
      // Mock implementation
      return [
        { user_id: userId, challenge_id: 1, completed: true, attempts: 1, best_score: 100, completed_at: new Date().toISOString() }
      ]
    }
  },

  async updateProgress(progressData: Partial<UserProgress>): Promise<UserProgress> {
    if (isRealSupabase && supabase) {
      const { data, error } = await supabase
        .from('user_progress')
        .upsert(progressData)
        .select()
        .single()
      
      if (error) throw error
      return data
    } else {
      // Mock implementation
      return {
        user_id: progressData.user_id || 1,
        challenge_id: progressData.challenge_id || 1,
        completed: progressData.completed || false,
        attempts: progressData.attempts || 1,
        best_score: progressData.best_score || 0,
        completed_at: progressData.completed_at || new Date().toISOString()
      } as UserProgress
    }
  }
} 