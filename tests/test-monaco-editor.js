const puppeteer = require('puppeteer');

async function testMonacoEditor() {
  const browser = await puppeteer.launch({ headless: false });
  const page = await browser.newPage();
  
  try {
    console.log('🧪 Testing Monaco Editor visibility...');
    
    // Navigate to the code editor page
    await page.goto('http://localhost:3000/code-editor');
    console.log('✅ Navigated to code editor page');
    
    // Wait for the page to load
    await page.waitForTimeout(3000);
    
    // Check if the editor container exists
    const editorContainer = await page.$('.monaco-editor');
    if (editorContainer) {
      console.log('✅ Monaco editor container found');
      
      // Check if the editor is visible
      const isVisible = await editorContainer.isVisible();
      console.log('📊 Editor visible:', isVisible);
      
      // Get the dimensions
      const box = await editorContainer.boundingBox();
      console.log('📏 Editor dimensions:', box);
      
      // Check if there's any content
      const editorContent = await page.$eval('.monaco-editor', el => {
        return {
          hasContent: el.children.length > 0,
          childCount: el.children.length,
          innerHTML: el.innerHTML.substring(0, 200) + '...'
        };
      });
      console.log('📋 Editor content:', editorContent);
      
    } else {
      console.log('❌ Monaco editor container not found');
      
      // Check what's actually on the page
      const pageContent = await page.content();
      console.log('📄 Page content preview:', pageContent.substring(0, 1000));
      
      // Check for any error messages
      const errorElements = await page.$$('[class*="error"], [class*="Error"]');
      console.log('🚨 Error elements found:', errorElements.length);
      
      // Check console logs
      const logs = await page.evaluate(() => {
        return window.console.logs || [];
      });
      console.log('📝 Console logs:', logs);
    }
    
    // Take a screenshot for debugging
    await page.screenshot({ path: 'monaco-editor-test.png', fullPage: true });
    console.log('📸 Screenshot saved as monaco-editor-test.png');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  } finally {
    await browser.close();
  }
}

testMonacoEditor(); 