// Simple Judge0 Test - Manual Environment Loading
import fs from 'fs'

// Read environment variables manually
function loadEnvFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8')
    const env = {}
    
    content.split('\n').forEach(line => {
      const [key, ...valueParts] = line.split('=')
      if (key && valueParts.length > 0) {
        env[key.trim()] = valueParts.join('=').trim()
      }
    })
    
    return env
  } catch (error) {
    console.log(`Could not read ${filePath}:`, error.message)
    return {}
  }
}

const env = loadEnvFile('.env.local')
const API_KEY = env.NEXT_PUBLIC_JUDGE0_API_KEY
const JUDGE0_URL = 'https://judge0-ce.p.rapidapi.com'

async function quickTest() {
  console.log('🧪 Quick Judge0 Test\n')
  
  if (!API_KEY || API_KEY === 'your_judge0_api_key_here') {
    console.log('❌ JUDGE0_API_KEY not found in .env.local!')
    console.log('📋 Current API Key:', API_KEY ? 'Set' : 'Not set')
    return
  }
  
  console.log('✅ API Key found, testing Judge0...')
  console.log('🔑 API Key:', API_KEY.substring(0, 10) + '...')
  
  try {
    // Test 1: Check languages
    console.log('\n1. Testing Languages API...')
    const languagesResponse = await fetch(`${JUDGE0_URL}/languages`, {
      headers: {
        'X-RapidAPI-Key': API_KEY,
        'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com'
      }
    })
    
    if (languagesResponse.ok) {
      const languages = await languagesResponse.json()
      console.log(`✅ Languages API working - Found ${languages.length} languages`)
    } else {
      const errorText = await languagesResponse.text()
      console.log('❌ Languages API failed:', languagesResponse.status, errorText)
      return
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
      console.log('🎫 Token:', submission.token)
      
      // Poll for results
      console.log('\n3. Polling for results...')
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
          console.log(`   Status: ${result.status.description} (ID: ${result.status.id})`)
          if (result.status.id > 2) { // Processing complete
            break
          }
        }
      }
      
      if (result && result.stdout) {
        console.log('\n✅ Code execution successful!')
        console.log('📤 Output:', result.stdout.trim())
        console.log('⏱️  Time:', result.time, 'seconds')
        console.log('💾 Memory:', result.memory, 'KB')
        console.log('🎯 Status:', result.status.description)
      } else {
        console.log('\n❌ Code execution failed or timed out')
        if (result) {
          console.log('Error:', result.stderr || result.compile_output || 'Unknown error')
        }
      }
    } else {
      const errorText = await submissionResponse.text()
      console.log('❌ Code submission failed:', submissionResponse.status, errorText)
    }
    
  } catch (error) {
    console.log('❌ Test failed:', error.message)
  }
}

quickTest() 