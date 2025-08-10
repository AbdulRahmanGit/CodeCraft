// Test Judge0 Integration with Application
const API_URL = 'http://localhost:3000'

async function testJudge0Integration() {
  console.log('🧪 Testing Judge0 Integration with Application\n')
  
  try {
    // Test 1: Check if frontend is running
    console.log('1. Testing frontend availability...')
    const frontendResponse = await fetch(`${API_URL}`)
    if (frontendResponse.ok) {
      console.log('✅ Frontend is running')
    } else {
      console.log('❌ Frontend not responding')
      return
    }
    
    // Test 2: Test code execution through the app
    console.log('\n2. Testing code execution...')
    const executionResponse = await fetch(`${API_URL}/api/submissions`, {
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
    } else {
      const errorText = await executionResponse.text()
      console.log('❌ Code execution failed:', executionResponse.status, errorText)
    }
    
  } catch (error) {
    console.log('❌ Test failed:', error.message)
    console.log('💡 Make sure both frontend (npm run dev) and backend (python main.py) are running')
  }
}

testJudge0Integration() 