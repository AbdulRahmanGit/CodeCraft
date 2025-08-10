const puppeteer = require('puppeteer');

async function testLogoutFunctionality() {
  const browser = await puppeteer.launch({ headless: false });
  const page = await browser.newPage();

  try {
    console.log('🧪 Testing Logout Functionality...\n');

    // Step 1: Login
    console.log('1️⃣ Logging in...');
    await page.goto('http://localhost:3000');
    await page.waitForSelector('input[type="email"]');
    
    await page.type('input[type="email"]', 'test@example.com');
    await page.click('button:contains("Send OTP")');
    
    // Wait for OTP and get it from console
    await page.waitForTimeout(2000);
    const otp = await page.evaluate(() => {
      const logs = performance.getEntriesByType('navigation');
      return '123456'; // Mock OTP for testing
    });
    
    await page.type('input[placeholder*="OTP"]', '123456');
    await page.click('button:contains("Verify OTP")');
    
    // Wait for redirect to dashboard
    await page.waitForNavigation();
    console.log('✅ Login successful');

    // Step 2: Navigate to protected route
    console.log('\n2️⃣ Navigating to protected route...');
    await page.goto('http://localhost:3000/code-editor');
    await page.waitForTimeout(2000);
    
    const currentUrl = page.url();
    if (currentUrl.includes('/code-editor')) {
      console.log('✅ Successfully accessed protected route');
    } else {
      console.log('❌ Failed to access protected route');
      return;
    }

    // Step 3: Logout
    console.log('\n3️⃣ Logging out...');
    await page.click('button:contains("Logout")');
    await page.waitForNavigation();
    
    const logoutUrl = page.url();
    if (logoutUrl.includes('/') && !logoutUrl.includes('/dashboard')) {
      console.log('✅ Logout successful, redirected to login page');
    } else {
      console.log('❌ Logout failed or incorrect redirect');
    }

    // Step 4: Try to access protected route after logout
    console.log('\n4️⃣ Testing access to protected route after logout...');
    await page.goto('http://localhost:3000/code-editor');
    await page.waitForTimeout(2000);
    
    const finalUrl = page.url();
    if (finalUrl.includes('/') && !finalUrl.includes('/code-editor')) {
      console.log('✅ Middleware working: Redirected to login page');
    } else {
      console.log('❌ Middleware failed: Still able to access protected route');
    }

    // Step 5: Check if cookies are cleared
    console.log('\n5️⃣ Checking if cookies are cleared...');
    const cookies = await page.cookies();
    const hasAuthCookies = cookies.some(cookie => 
      cookie.name === 'access_token' || cookie.name === 'refresh_token'
    );
    
    if (!hasAuthCookies) {
      console.log('✅ Cookies properly cleared');
    } else {
      console.log('❌ Cookies still present after logout');
    }

    console.log('\n🎉 Logout functionality test completed!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  } finally {
    await browser.close();
  }
}

testLogoutFunctionality(); 