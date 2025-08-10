// Quick Judge0 Test Script
// Run this after setting up your API key

const JUDGE0_URL = 'https://judge0-ce.p.rapidapi.com'
// Load environment variables from .env.local
import { config } from 'dotenv'
config({ path: '.env.local' })

const API_KEY = process.env.JUDGE0_API_KEY || process.env.NEXT_PUBLIC_JUDGE0_API_KEY

async function quickTest() {
  console.log('🧪 Quick Judge0 Test\n')
  
  if (!API_KEY || API_KEY === 'your_judge0_api_key_here') {
    console.log('❌ JUDGE0_API_KEY not set!')
    console.log('📋 To fix this:')
    console.log('1. Get free API key from: https://rapidapi.com/judge0-official/api/judge0-ce/')
    console.log('2. Create .env.local with: NEXT_PUBLIC_JUDGE0_API_KEY=your_key')
    console.log('3. Create backend/.env with: JUDGE0_API_KEY=your_key')
    console.log('4. Restart your development server')
    return
  }
  
  console.log('✅ API Key found, testing Judge0...')
  
  try {
    // Test 1: Check languages
    const languagesResponse = await fetch(`${JUDGE0_URL}/languages`, {
      headers: {
        'X-RapidAPI-Key': API_KEY,
        'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com'
      }
    })
    
    if (languagesResponse.ok) {
      console.log('✅ Languages API working')
    } else {
      console.log('❌ Languages API failed:', languagesResponse.status)
      return
    }
    
    // Test 2: Execute simple Python code
    const submissionResponse = await fetch(`${JUDGE0_URL}/submissions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-RapidAPI-Key': API_KEY,
        'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com'
      },
      body: JSON.stringify({
        source_code: 'print("Hello Judge0!")',
        language_id: 71, // Python 3.8
        stdin: '',
        cpu_time_limit: 5,
        memory_limit: 512000
      })
    })
    
    if (submissionResponse.ok) {
      const submission = await submissionResponse.json()
      console.log('✅ Code submission successful')
      
      // Poll for results
      let result = null
      for (let i = 0; i < 10; i++) {
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        const resultResponse = await fetch(`${JUDGE0_URL}/submissions/${submission.token}`, {
          headers: {
            'X-RapidAPI-Key': API_KEY,
            'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com'
          }
        })
        
        if (resultResponse.ok) {
          result = await resultResponse.json()
          if (result.status.id > 2) { // Processing complete
            break
          }
        }
      }
      
      if (result && result.stdout) {
        console.log('✅ Code execution successful!')
        console.log('📤 Output:', result.stdout.trim())
        console.log('⏱️  Time:', result.time, 'seconds')
        console.log('💾 Memory:', result.memory, 'KB')
      } else {
        console.log('❌ Code execution failed or timed out')
      }
    } else {
      console.log('❌ Code submission failed:', submissionResponse.status)
    }
    
  } catch (error) {
    console.log('❌ Test failed:', error.message)
  }
}

quickTest() 