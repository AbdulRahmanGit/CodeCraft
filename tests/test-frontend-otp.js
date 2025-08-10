import fetch from 'node-fetch';

async function testFrontendOTP() {
  console.log('🌐 Testing Frontend OTP Flow...\n');
  
  const frontendUrl = 'http://localhost:3000';
  const testEmail = 'test@example.com';
  
  try {
    // Step 1: Send OTP via frontend API
    console.log('1. Sending OTP via Frontend API...');
    const sendResponse = await fetch(`${frontendUrl}/api/auth/otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail })
    });
    
    if (sendResponse.ok) {
      const sendResult = await sendResponse.json();
      console.log('✅ Frontend OTP sent successfully');
      console.log('🔑 OTP Code:', sendResult.otp);
      
      // Step 2: Verify OTP via frontend API
      console.log('\n2. Verifying OTP via Frontend API...');
      const verifyResponse = await fetch(`${frontendUrl}/api/auth/otp`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email: testEmail, 
          otp: sendResult.otp 
        })
      });
      
      if (verifyResponse.ok) {
        const verifyResult = await verifyResponse.json();
        console.log('✅ Frontend OTP verified successfully');
        console.log('👤 User:', verifyResult.user.email);
        console.log('🎉 Frontend OTP flow working!');
      } else {
        const errorData = await verifyResponse.json();
        console.log('❌ Frontend OTP verification failed:', errorData.error);
      }
    } else {
      const errorData = await sendResponse.json();
      console.log('❌ Frontend OTP sending failed:', errorData.error);
    }
    
  } catch (error) {
    console.log('❌ Frontend OTP test failed:', error.message);
  }
}

testFrontendOTP(); 