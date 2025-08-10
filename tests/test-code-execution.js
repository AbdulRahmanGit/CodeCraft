import fetch from 'node-fetch'

const BACKEND_URL = 'http://localhost:8000'

async function testCodeExecution() {
  console.log('🧪 Testing Code Execution...\n')
  
  const testCases = [
    {
      code: 'print("Hello, World!")',
      language: 'python',
      expected: 'Hello, World!'
    },
    {
      code: 'console.log("Hello, JavaScript!")',
      language: 'javascript',
      expected: 'Hello, JavaScript!'
    }
  ]
  
  for (const testCase of testCases) {
    console.log(`Testing ${testCase.language}...`)
    console.log(`Code: ${testCase.code}`)
    
    try {
      const response = await fetch(`${BACKEND_URL}/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: testCase.code,
          language: testCase.language,
          test_cases: []
        })
      })
      
      const result = await response.json()
      console.log('✅ Result:', JSON.stringify(result, null, 2))
      
      if (result.status === 'completed') {
        console.log('✅ Execution successful!')
      } else {
        console.log('❌ Execution failed:', result.error)
      }
      
    } catch (error) {
      console.error('❌ Request failed:', error.message)
    }
    
    console.log('---\n')
  }
}

testCodeExecution() 