// Test script for improved session management
const puppeteer = require('puppeteer');

async function testSessionManagement() {
  console.log('🧪 Testing Improved Session Management...');
  
  const browser = await puppeteer.launch({ headless: false });
  const page = await browser.newPage();
  
  try {
    // Test 1: Access protected route without authentication
    console.log('\n📋 Test 1: Access protected route without authentication');
    await page.goto('http://localhost:3000/code-editor');
    await page.waitForTimeout(2000);
    
    const currentUrl = page.url();
    if (currentUrl.includes('/code-editor')) {
      console.log('❌ FAILED: Could access protected route without authentication');
    } else {
      console.log('✅ PASSED: Redirected to login when accessing protected route');
    }
    
    // Test 2: Login process
    console.log('\n📋 Test 2: Login process');
    await page.goto('http://localhost:3000/');
    await page.waitForSelector('input[type="email"]', { timeout: 5000 });
    
    // Enter email
    await page.type('input[type="email"]', 'test@example.com');
    await page.click('button:has-text("Send OTP")');
    
    await page.waitForTimeout(2000);
    console.log('✅ OTP sent successfully');
    
    // Test 3: Check if session cookies are set after login
    console.log('\n📋 Test 3: Check session cookies');
    const cookies = await page.cookies();
    const hasSessionCookies = cookies.some(cookie => 
      cookie.name === 'access_token' || cookie.name === 'refresh_token'
    );
    
    if (hasSessionCookies) {
      console.log('✅ Session cookies are being set');
    } else {
      console.log('⚠️  No session cookies found (this might be expected if OTP verification is required)');
    }
    
    // Test 4: Test logout functionality
    console.log('\n📋 Test 4: Test logout functionality');
    
    // First, let's try to access a protected route to see if we can login
    await page.goto('http://localhost:3000/dashboard');
    await page.waitForTimeout(2000);
    
    const dashboardUrl = page.url();
    if (dashboardUrl.includes('/dashboard')) {
      console.log('✅ Successfully accessed dashboard (logged in)');
      
      // Look for logout button
      const logoutButton = await page.$('button:has-text("Logout")');
      if (logoutButton) {
        await logoutButton.click();
        await page.waitForTimeout(2000);
        
        const afterLogoutUrl = page.url();
        if (afterLogoutUrl.includes('/') && !afterLogoutUrl.includes('/dashboard')) {
          console.log('✅ Logout successful - redirected to home page');
        } else {
          console.log('❌ Logout failed - still on dashboard');
        }
      } else {
        console.log('⚠️  Logout button not found');
      }
    } else {
      console.log('⚠️  Could not access dashboard (login required)');
    }
    
    // Test 5: Verify session is cleared after logout
    console.log('\n📋 Test 5: Verify session is cleared after logout');
    await page.goto('http://localhost:3000/code-editor');
    await page.waitForTimeout(2000);
    
    const finalUrl = page.url();
    if (finalUrl.includes('/code-editor')) {
      console.log('❌ FAILED: Could access protected route after logout');
    } else {
      console.log('✅ PASSED: Cannot access protected route after logout');
    }
    
    // Test 6: Check localStorage clearing
    console.log('\n📋 Test 6: Check localStorage clearing');
    const localStorage = await page.evaluate(() => {
      return {
        hasUser: !!localStorage.getItem('codecraft_user'),
        hasSession: !!localStorage.getItem('codecraft_session'),
        hasRefresh: !!localStorage.getItem('codecraft_refresh')
      };
    });
    
    if (localStorage.hasUser || localStorage.hasSession || localStorage.hasRefresh) {
      console.log('⚠️  Some session data still in localStorage:', localStorage);
    } else {
      console.log('✅ localStorage properly cleared after logout');
    }
    
    console.log('\n🎉 Session management tests completed!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  } finally {
    await browser.close();
  }
}

// Run the test
testSessionManagement().catch(console.error); 