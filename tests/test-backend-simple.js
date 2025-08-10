import fetch from 'node-fetch';

async function testBackend() {
  console.log('🔧 Testing Backend...');
  
  try {
    // Test backend health
    const response = await fetch('http://localhost:8000/health');
    if (response.ok) {
      const health = await response.json();
      console.log('✅ Backend is running!');
      console.log('📊 Health:', health);
    } else {
      console.log('❌ Backend health check failed:', response.status);
    }
  } catch (error) {
    console.log('❌ Backend not accessible:', error.message);
    console.log('💡 Make sure to run: cd backend && python main.py');
  }
}

testBackend(); 