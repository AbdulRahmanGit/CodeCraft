"use client"

import { useState } from 'react'
import SimpleMonacoEditor from '@/components/simple-monaco-editor'

export default function TestMonacoPage() {
  const [code, setCode] = useState('console.log("Hello, Monaco!");')

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
          Monaco Editor Test
        </h1>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Simple Monaco Editor Test
          </h2>
          
          <div className="mb-4">
            <p className="text-gray-600 dark:text-gray-400 mb-2">
              This is a test of the Monaco editor. You should see a code editor below:
            </p>
          </div>
          
          <div className="border border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden">
            <SimpleMonacoEditor
              initialCode={code}
              language="javascript"
              theme="vs-dark"
              onCodeChange={(newCode) => {
                console.log('Code changed:', newCode.substring(0, 50) + '...')
                setCode(newCode)
              }}
            />
          </div>
          
          <div className="mt-6 p-4 bg-gray-100 dark:bg-gray-900 rounded-lg">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
              Debug Info:
            </h3>
            <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
              <p>Code length: {code.length} characters</p>
              <p>Lines: {code.split('\n').length}</p>
              <p>Code preview: {code.substring(0, 100)}...</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 