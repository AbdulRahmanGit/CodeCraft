const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

async function testFileUpload() {
  const browser = await puppeteer.launch({ headless: false });
  const page = await browser.newPage();

  try {
    console.log('🧪 Testing File Upload Functionality...\n');

    // Step 1: Create a test file
    console.log('1️⃣ Creating test file...');
    const testCode = `console.log("Hello from uploaded file!");
const testFunction = () => {
  return "This is a test function";
};
console.log(testFunction());`;
    
    const testFilePath = path.join(__dirname, 'test-upload.js');
    fs.writeFileSync(testFilePath, testCode);
    console.log('✅ Test file created:', testFilePath);

    // Step 2: Login to the application
    console.log('\n2️⃣ Logging in...');
    await page.goto('http://localhost:3003');
    await page.waitForSelector('input[type="email"]');
    
    await page.type('input[type="email"]', 'test@example.com');
    await page.click('button:contains("Send OTP")');
    
    await page.waitForTimeout(2000);
    await page.type('input[placeholder*="OTP"]', '123456');
    await page.click('button:contains("Verify OTP")');
    
    await page.waitForNavigation();
    console.log('✅ Login successful');

    // Step 3: Navigate to code editor
    console.log('\n3️⃣ Navigating to code editor...');
    await page.goto('http://localhost:3003/code-editor');
    await page.waitForTimeout(3000);
    console.log('✅ Code editor loaded');

    // Step 4: Click Load button
    console.log('\n4️⃣ Clicking Load button...');
    await page.click('button:contains("Load")');
    console.log('✅ Load button clicked');

    // Step 5: Upload the test file
    console.log('\n5️⃣ Uploading test file...');
    const [fileChooser] = await Promise.all([
      page.waitForFileChooser(),
      page.click('button:contains("Load")')
    ]);
    
    await fileChooser.accept([testFilePath]);
    console.log('✅ File selected for upload');

    // Step 6: Wait for file to load
    console.log('\n6️⃣ Waiting for file to load...');
    await page.waitForTimeout(2000);

    // Step 7: Check if file is loaded
    console.log('\n7️⃣ Verifying file upload...');
    
    // Check if the file tab appears
    const fileTab = await page.$('button:contains("test-upload.js")');
    if (fileTab) {
      console.log('✅ File tab appears in editor');
    } else {
      console.log('❌ File tab not found');
    }

    // Check if content is loaded
    const editorContent = await page.evaluate(() => {
      // Try to get content from Monaco editor
      const editorElement = document.querySelector('.monaco-editor');
      if (editorElement) {
        return 'Editor found';
      }
      return 'Editor not found';
    });
    
    console.log('Editor status:', editorContent);

    // Step 8: Test auto-save functionality
    console.log('\n8️⃣ Testing auto-save button...');
    
    // Check initial auto-save state
    const autoSaveButton = await page.$('button:contains("Auto-save")');
    if (autoSaveButton) {
      const buttonText = await autoSaveButton.evaluate(el => el.textContent);
      console.log('Auto-save button text:', buttonText);
      
      // Click auto-save button to toggle
      await autoSaveButton.click();
      await page.waitForTimeout(1000);
      
      const newButtonText = await autoSaveButton.evaluate(el => el.textContent);
      console.log('Auto-save button text after toggle:', newButtonText);
      
      if (newButtonText !== buttonText) {
        console.log('✅ Auto-save toggle working');
      } else {
        console.log('❌ Auto-save toggle not working');
      }
    } else {
      console.log('❌ Auto-save button not found');
    }

    console.log('\n🎉 File upload test completed!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  } finally {
    // Clean up test file
    try {
      fs.unlinkSync(path.join(__dirname, 'test-upload.js'));
      console.log('🧹 Test file cleaned up');
    } catch (e) {
      console.log('No test file to clean up');
    }
    
    await browser.close();
  }
}

testFileUpload(); 