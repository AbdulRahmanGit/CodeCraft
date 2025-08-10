"use client"

import { useState } from 'react'
import MonacoEditor from '@/components/monaco-editor'

export default function MonacoTestPage() {
  const [code, setCode] = useState('console.log("Hello, Monaco!");')

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Monaco Editor Test
        </h1>
        <p className="text-sm text-gray-600 dark:text-gray-300">
          Testing Monaco Editor functionality
        </p>
      </div>

      {/* Editor */}
      <div className="flex-1 min-h-0">
        <div className="h-full bg-white dark:bg-gray-800">
          <MonacoEditor
            initialCode={code}
            language="javascript"
            theme="vs-dark"
            onCodeChange={(newCode) => {
              console.log('Code changed:', newCode.substring(0, 50) + '...')
              setCode(newCode)
            }}
            onExecute={async (code) => {
              console.log('Executing code:', code.substring(0, 50) + '...')
              return {
                status: 'completed',
                output: 'Test execution successful',
                execution_time: 100,
                memory_used: 1024
              }
            }}
            hideRunButton={true}
          />
        </div>
      </div>

      {/* Debug Info */}
      <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-4">
        <h3 className="font-semibold mb-2">Debug Info</h3>
        <div className="text-sm text-gray-600 dark:text-gray-400">
          <p>Current code length: {code.length} characters</p>
          <p>Code preview: {code.substring(0, 100)}...</p>
        </div>
      </div>
    </div>
  )
} 