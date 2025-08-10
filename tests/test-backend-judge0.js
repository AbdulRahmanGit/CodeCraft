// Test Backend Execute Endpoint with Judge0
const BACKEND_URL = 'http://localhost:8000'

async function testBackendJudge0() {
  console.log('🧪 Testing Backend Execute Endpoint with Judge0\n')
  
  try {
    // Test 1: Check if backend is running
    console.log('1. Testing backend availability...')
    const healthResponse = await fetch(`${BACKEND_URL}/health`)
    if (healthResponse.ok) {
      console.log('✅ Backend is running')
    } else {
      console.log('❌ Backend not responding')
      return
    }
    
    // Test 2: Test code execution through backend
    console.log('\n2. Testing code execution...')
    const executionResponse = await fetch(`${BACKEND_URL}/execute`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        code: 'print("Hello from Judge0!")',
        language: 'python',
        test_cases: []
      })
    })
    
    if (executionResponse.ok) {
      const result = await executionResponse.json()
      console.log('✅ Code execution successful!')
      console.log('📊 Result:', JSON.stringify(result, null, 2))
      
      // Check if Judge0 was used
      if (result.executor === 'judge0') {
        console.log('🎯 Judge0 executor was used successfully!')
      } else {
        console.log('⚠️  Judge0 not used, fallback executor was used')
      }
    } else {
      const errorText = await executionResponse.text()
      console.log('❌ Code execution failed:', executionResponse.status, errorText)
    }
    
  } catch (error) {
    console.log('❌ Test failed:', error.message)
    console.log('💡 Make sure backend is running: cd backend && python main.py')
  }
}

testBackendJudge0() 