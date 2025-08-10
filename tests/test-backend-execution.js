const testBackendExecution = async () => {
  try {
    console.log('🧪 Testing backend execution...')
    
    const response = await fetch('http://localhost:8000/execute', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        code: 'print("Hello World")',
        language: 'python',
        test_cases: []
      }),
    })

    const result = await response.json()
    
    console.log('✅ Backend response:', result)
    
    if (response.ok) {
      console.log('✅ Backend execution working!')
      console.log('Output:', result.output)
      console.log('Status:', result.status)
    } else {
      console.log('❌ Backend execution failed:', result)
    }
  } catch (error) {
    console.error('❌ Backend connection failed:', error.message)
  }
}

testBackendExecution() 