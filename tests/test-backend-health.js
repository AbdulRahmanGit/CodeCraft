const fetch = require('node-fetch');

async function testBackendHealth() {
  try {
    console.log('🧪 Testing backend health...');
    
    const response = await fetch('http://localhost:8000/health');
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ Backend is healthy:', data);
    } else {
      console.log('❌ Backend health check failed:', response.status, response.statusText);
    }
  } catch (error) {
    console.log('❌ Backend connection failed:', error.message);
    console.log('💡 Make sure the backend is running on http://localhost:8000');
  }
}

testBackendHealth(); 