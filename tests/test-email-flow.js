import fetch from 'node-fetch';

async function testEmailFlow() {
  console.log('📧 Testing Complete Email Flow...\n');
  
  const backendUrl = 'http://localhost:8000';
  const testEmail = 'test@example.com';
  
  try {
    // Step 1: Send OTP via backend SMTP
    console.log('1. Sending OTP via Backend SMTP...');
    const sendResponse = await fetch(`${backendUrl}/api/otp/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail })
    });
    
    if (sendResponse.ok) {
      const sendResult = await sendResponse.json();
      console.log('✅ OTP sent successfully via SMTP');
      console.log('🔑 OTP Code:', sendResult.otp);
      
      // Step 2: Verify OTP
      console.log('\n2. Verifying OTP...');
      const verifyResponse = await fetch(`${backendUrl}/api/otp/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email: testEmail, 
          otp: sendResult.otp 
        })
      });
      
      if (verifyResponse.ok) {
        const verifyResult = await verifyResponse.json();
        console.log('✅ OTP verified successfully');
        console.log('👤 User:', verifyResult.user.email);
        console.log('🎉 Complete email flow working!');
      } else {
        console.log('❌ OTP verification failed:', verifyResponse.status);
      }
    } else {
      console.log('❌ OTP sending failed:', sendResponse.status);
    }
    
  } catch (error) {
    console.log('❌ Email flow test failed:', error.message);
  }
}

testEmailFlow(); 