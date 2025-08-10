"use client"

import { useState } from 'react'
import SimpleMonacoEditor from '@/components/simple-monaco-editor'

export default function TestScroll() {
  const [language, setLanguage] = useState('python')
  
  // Create a long code sample to test scrolling
  const longCode = `# Test scrolling functionality
# This is a long Python file to test scrolling

def fibonacci(n):
    """Calculate the nth Fibonacci number"""
    if n <= 1:
        return n
    return fibonacci(n-1) + fibonacci(n-2)

# Test the function
for i in range(10):
    print(f"F({i}) = {fibonacci(i)}")

# More lines to test scrolling
print("Line 15")
print("Line 16")
print("Line 17")
print("Line 18")
print("Line 19")
print("Line 20")
print("Line 21")
print("Line 22")
print("Line 23")
print("Line 24")
print("Line 25")
print("Line 26")
print("Line 27")
print("Line 28")
print("Line 29")
print("Line 30")
print("Line 31")
print("Line 32")
print("Line 33")
print("Line 34")
print("Line 35")
print("Line 36")
print("Line 37")
print("Line 38")
print("Line 39")
print("Line 40")
print("Line 41")
print("Line 42")
print("Line 43")
print("Line 44")
print("Line 45")
print("Line 46")
print("Line 47")
print("Line 48")
print("Line 49")
print("Line 50")

# Final line
print("Scrolling test completed!")`

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-4">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
            Monaco Editor Scrolling Test
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Test scrolling and line navigation in the Monaco editor
          </p>
        </div>
        
        <div className="h-96">
          <SimpleMonacoEditor
            initialCode={longCode}
            language={language}
            theme="vs-dark"
            onCodeChange={(code) => console.log('Code changed:', code.length)}
          />
        </div>
        
        <div className="mt-4 p-4 bg-white dark:bg-slate-800 rounded-lg">
          <h2 className="text-lg font-semibold mb-2">Test Instructions:</h2>
          <ul className="list-disc list-inside space-y-1 text-sm text-slate-600 dark:text-slate-400">
            <li>Try scrolling up and down in the editor</li>
            <li>Click on different line numbers to navigate</li>
            <li>Use Ctrl+G (or Cmd+G on Mac) to go to a specific line</li>
            <li>Try selecting text and scrolling</li>
            <li>Resize the browser window to test responsive behavior</li>
          </ul>
        </div>
      </div>
    </div>
  )
} 