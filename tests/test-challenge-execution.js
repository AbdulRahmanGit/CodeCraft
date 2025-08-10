const puppeteer = require('puppeteer');

async function testChallengeExecution() {
  const browser = await puppeteer.launch({ headless: false });
  const page = await browser.newPage();
  
  try {
    console.log('🧪 Testing challenge execution...');
    
    // Navigate to the challenges page
    await page.goto('http://localhost:3000/challenges/python');
    console.log('✅ Navigated to challenges page');
    
    // Wait for challenges to load
    await page.waitForSelector('[data-testid="challenge-card"]', { timeout: 10000 });
    console.log('✅ Challenges loaded');
    
    // Click on the first challenge
    await page.click('[data-testid="challenge-card"]');
    console.log('✅ Clicked on challenge');
    
    // Wait for challenge page to load
    await page.waitForSelector('.monaco-editor', { timeout: 10000 });
    console.log('✅ Challenge page loaded');
    
    // Wait a bit for the editor to be ready
    await page.waitForTimeout(2000);
    
    // Click the Run Code button
    await page.click('button:has-text("Run Code")');
    console.log('✅ Clicked Run Code button');
    
    // Wait for execution to complete
    await page.waitForTimeout(5000);
    
    // Check the output
    const output = await page.$eval('pre', el => el.textContent);
    console.log('📋 Output:', output);
    
    // Check if output contains [Object, Object]
    if (output && output.includes('[Object, Object]')) {
      console.error('❌ Found [Object, Object] in output - this indicates an error');
    } else {
      console.log('✅ Output looks good - no [Object, Object] found');
    }
    
    // Check execution status
    const statusElement = await page.$('[data-testid="execution-status"]');
    if (statusElement) {
      const status = await statusElement.textContent();
      console.log('📊 Execution status:', status);
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  } finally {
    await browser.close();
  }
}

testChallengeExecution(); 