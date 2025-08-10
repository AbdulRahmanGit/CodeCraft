import fetch from 'node-fetch'

const testSimpleExecution = async () => {
  try {
    console.log('🧪 Testing simple code execution...')
    
    const response = await fetch('http://localhost:8000/execute', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        code: 'print("Hello from test!")',
        language: 'python',
        test_cases: []
      }),
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }

    const result = await response.json()
    
    console.log('✅ Backend response:', result)
    
    if (result.status === 'completed' && result.output) {
      console.log('✅ Code execution working!')
      console.log('Output:', result.output)
      console.log('Executor:', result.executor)
      console.log('Time:', result.execution_time)
    } else {
      console.log('❌ Code execution failed:', result)
    }
  } catch (error) {
    console.error('❌ Test failed:', error.message)
  }
}

testSimpleExecution() 