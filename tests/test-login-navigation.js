import fetch from 'node-fetch'

const BASE_URL = 'http://localhost:3000'
const BACKEND_URL = 'http://localhost:8000'

async function testLoginNavigation() {
  console.log('🔐 Testing Login Navigation Flow...\n')
  
  try {
    // 1. Test OTP sending
    console.log('1. Sending OTP...')
    const otpResponse = await fetch(`${BASE_URL}/api/auth/otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test@example.com' })
    })
    
    const otpData = await otpResponse.json()
    console.log('✅ OTP Response:', otpData)
    
    if (!otpResponse.ok) {
      throw new Error(`OTP sending failed: ${otpData.error}`)
    }
    
    // 2. Test OTP verification
    console.log('\n2. Verifying OTP...')
    const verifyResponse = await fetch(`${BASE_URL}/api/auth/otp`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        email: 'test@example.com', 
        otp: otpData.otp 
      })
    })
    
    const verifyData = await verifyResponse.json()
    console.log('✅ Verification Response:', verifyData)
    
    if (!verifyResponse.ok) {
      throw new Error(`OTP verification failed: ${verifyData.error}`)
    }
    
    // 3. Test code execution
    console.log('\n3. Testing Code Execution...')
    const codeResponse = await fetch(`${BACKEND_URL}/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: 'print("Hello, World!")',
        language: 'python',
        test_cases: []
      })
    })
    
    const codeData = await codeResponse.json()
    console.log('✅ Code Execution Response:', codeData)
    
    if (!codeResponse.ok) {
      throw new Error(`Code execution failed: ${codeData.detail}`)
    }
    
    // 4. Test dashboard access
    console.log('\n4. Testing Dashboard Access...')
    const dashboardResponse = await fetch(`${BASE_URL}/dashboard`)
    console.log('✅ Dashboard Status:', dashboardResponse.status)
    
    console.log('\n🎉 All tests passed!')
    console.log('\n📋 Manual Testing Instructions:')
    console.log('1. Go to http://localhost:3000')
    console.log('2. Enter email: test@example.com')
    console.log('3. Click "Send OTP"')
    console.log('4. Enter the OTP shown in console')
    console.log('5. Click "Verify OTP"')
    console.log('6. Should redirect to dashboard automatically')
    console.log('7. Go to Monaco Editor to test code execution')
    
  } catch (error) {
    console.error('❌ Test failed:', error.message)
  }
}

testLoginNavigation() 