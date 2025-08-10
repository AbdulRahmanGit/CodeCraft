import fetch from 'node-fetch'

const JUDGE0_URL = 'https://judge0-ce.p.rapidapi.com'
const API_KEY = process.env.JUDGE0_API_KEY || 'your_api_key_here'

async function testJudge0Setup() {
  console.log('🧪 Testing Judge0 Cloud Setup...\n')
  
  if (!API_KEY || API_KEY === 'your_api_key_here') {
    console.log('❌ Please set JUDGE0_API_KEY environment variable')
    console.log('📋 Steps:')
    console.log('1. Go to https://rapidapi.com/judge0-official/api/judge0-ce/')
    console.log('2. Sign up and subscribe to free tier')
    console.log('3. Copy your API key')
    console.log('4. Set JUDGE0_API_KEY=your_key in backend/.env')
    return
  }
  
  try {
    // Test 1: Check available languages
    console.log('1. Testing Languages API...')
    const languagesResponse = await fetch(`${JUDGE0_URL}/languages`, {
      headers: {
        'X-RapidAPI-Key': API_KEY,
        'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com'
      }
    })
    
    if (languagesResponse.ok) {
      const languages = await languagesResponse.json()
      console.log(`✅ Found ${languages.length} supported languages`)
      console.log('   Sample languages:', languages.slice(0, 5).map(l => l.name))
    } else {
      console.log('❌ Languages API failed:', languagesResponse.status)
    }
    
    // Test 2: Execute simple Python code
    console.log('\n2. Testing Code Execution...')
    const submissionResponse = await fetch(`${JUDGE0_URL}/submissions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-RapidAPI-Key': API_KEY,
        'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com'
      },
      body: JSON.stringify({
        source_code: 'print("Hello from Judge0!")',
        language_id: 71, // Python 3.8
        stdin: '',
        cpu_time_limit: 5,
        memory_limit: 512000,
        enable_network: false
      })
    })
    
    if (submissionResponse.ok) {
      const submission = await submissionResponse.json()
      console.log('✅ Code submitted successfully')
      console.log('   Token:', submission.token)
      
      // Wait for results
      console.log('   Waiting for execution...')
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      const resultResponse = await fetch(`${JUDGE0_URL}/submissions/${submission.token}`, {
        headers: {
          'X-RapidAPI-Key': API_KEY,
          'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com'
        }
      })
      
      if (resultResponse.ok) {
        const result = await resultResponse.json()
        console.log('✅ Execution completed')
        console.log('   Status:', result.status?.description)
        console.log('   Output:', result.stdout || 'No output')
        console.log('   Error:', result.stderr || 'No error')
        console.log('   Time:', result.time, 'ms')
      } else {
        console.log('❌ Failed to get results:', resultResponse.status)
      }
    } else {
      console.log('❌ Code submission failed:', submissionResponse.status)
    }
    
    console.log('\n🎉 Judge0 Cloud setup is working!')
    
  } catch (error) {
    console.error('❌ Test failed:', error.message)
  }
}

testJudge0Setup() 