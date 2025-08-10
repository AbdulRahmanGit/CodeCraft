"use client"

import { useState, useRef, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { WebSocketClient } from '@/lib/backend'
import { Play, Square, RotateCcw, Users, MessageCircle } from 'lucide-react'

// Dynamically import Monaco Editor to avoid SSR issues
const Editor = dynamic(() => import('@monaco-editor/react').then(mod => ({ default: mod.Editor })), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600 dark:text-gray-400">Loading Monaco Editor...</p>
      </div>
    </div>
  )
})

// Utility function to safely format numbers
const safeNumberFormat = (value: any, decimals: number = 2): string => {
  if (value === null || value === undefined) return '0'
  const num = typeof value === 'number' ? value : parseFloat(value)
  return isNaN(num) ? '0' : num.toFixed(decimals)
}

const safeIntegerFormat = (value: any): string => {
  if (value === null || value === undefined) return '0'
  const num = typeof value === 'number' ? value : parseInt(value)
  return isNaN(num) ? '0' : num.toLocaleString()
}

interface MonacoEditorProps {
  initialCode?: string
  language?: string
  theme?: 'vs-dark' | 'vs-light'
  onCodeChange?: (code: string) => void
  onExecute?: (code: string) => void
  onLanguageChange?: (language: string) => void
  readOnly?: boolean
  collaboration?: boolean
  sessionId?: string
  hideRunButton?: boolean
}

// Language templates
const LANGUAGE_TEMPLATES = {
  python: `def fibonacci(n):
    """Calculate the nth Fibonacci number"""
    if n <= 1:
        return n
    return fibonacci(n-1) + fibonacci(n-2)

# Test the function
for i in range(10):
    print(f"F({i}) = {fibonacci(i)}")`,

  javascript: `function fibonacci(n) {
    // Calculate the nth Fibonacci number
    if (n <= 1) {
        return n;
    }
    return fibonacci(n-1) + fibonacci(n-2);
}

// Test the function
for (let i = 0; i < 10; i++) {
    console.log(\`F(\${i}) = \${fibonacci(i)}\`);
}`,

  java: `public class Fibonacci {
    public static int fibonacci(int n) {
        // Calculate the nth Fibonacci number
        if (n <= 1) {
            return n;
        }
        return fibonacci(n-1) + fibonacci(n-2);
    }
    
    public static void main(String[] args) {
        // Test the function
        for (int i = 0; i < 10; i++) {
            System.out.println("F(" + i + ") = " + fibonacci(i));
        }
    }
}`,

  cpp: `#include <iostream>
using namespace std;

int fibonacci(int n) {
    // Calculate the nth Fibonacci number
    if (n <= 1) {
        return n;
    }
    return fibonacci(n-1) + fibonacci(n-2);
}

int main() {
    // Test the function
    for (int i = 0; i < 10; i++) {
        cout << "F(" << i << ") = " << fibonacci(i) << endl;
    }
    return 0;
}`
}

export default function MonacoEditor({
  initialCode = '',
  language = 'python',
  theme = 'vs-dark',
  onCodeChange,
  onExecute,
  onLanguageChange,
  readOnly = false,
  collaboration = false,
  sessionId,
  hideRunButton = false
}: MonacoEditorProps) {
  console.log('MonacoEditor component rendered with props:', {
    initialCode: initialCode?.substring(0, 50) + '...',
    language,
    theme,
    readOnly,
    collaboration,
    hideRunButton
  });

  // Debug: Check if component is mounting
  useEffect(() => {
    console.log('MonacoEditor component mounted, code length:', code.length);
    
    // Check if Monaco editor container exists after a delay
    setTimeout(() => {
      const editorContainer = document.querySelector('.monaco-editor');
      if (editorContainer) {
        console.log('✅ Monaco editor container found in DOM');
        console.log('Container dimensions:', editorContainer.getBoundingClientRect());
        console.log('Container visibility:', window.getComputedStyle(editorContainer).visibility);
        console.log('Container display:', window.getComputedStyle(editorContainer).display);
      } else {
        console.log('❌ Monaco editor container not found in DOM');
      }
    }, 2000);
  }, []);
  const [code, setCode] = useState(initialCode || LANGUAGE_TEMPLATES.python)
  const [currentLanguage, setCurrentLanguage] = useState(language)
  const [isExecuting, setIsExecuting] = useState(false)
  const [executionResult, setExecutionResult] = useState<any>(null)
  const [wsClient, setWsClient] = useState<WebSocketClient | null>(null)
  const [connectedUsers, setConnectedUsers] = useState<string[]>([])
  const [chatMessages, setChatMessages] = useState<any[]>([])
  const [showChat, setShowChat] = useState(false)
  const [chatInput, setChatInput] = useState('')
  const editorRef = useRef<any>(null)

  // Update language when prop changes
  useEffect(() => {
    setCurrentLanguage(language)
  }, [language])

  // Initialize WebSocket for collaboration
  useEffect(() => {
    if (collaboration && sessionId) {
      const client = new WebSocketClient(`user-${Date.now()}`)
      
      client.onMessage((data) => {
        switch (data.type) {
          case 'code_update':
            setCode(data.code)
            break
          case 'user_joined':
            setConnectedUsers(prev => [...prev, data.user_info.name])
            break
          case 'user_disconnected':
            setConnectedUsers(prev => prev.filter(user => user !== data.user_info.name))
            break
          case 'chat_message':
            setChatMessages(prev => [...prev, data])
            break
        }
      })
      
      client.connect(sessionId)
      setWsClient(client)
      
      return () => {
        client.disconnect()
      }
    }
  }, [collaboration, sessionId])

  // Handle code changes
  const handleCodeChange = (value: string | undefined) => {
    const newCode = value || ''
    setCode(newCode)
    
    // Notify parent component
    onCodeChange?.(newCode)
    
    // Send to other users if collaborating
    if (wsClient && collaboration) {
      wsClient.sendCodeUpdateDebounced(newCode, 500)
    }
  }

  // Execute code
  const handleExecute = async () => {
    if (!code.trim()) return
    
    setIsExecuting(true)
    setExecutionResult(null)
    
    try {
      console.log('🚀 Executing code with language:', currentLanguage)
      console.log('Code length:', code.length)
      
      const result = await onExecute?.(code)
      console.log('✅ Execution result:', result)
      setExecutionResult(result)
    } catch (error) {
      console.error('❌ Execution error:', error)
      setExecutionResult({ 
        status: 'error',
        error: error instanceof Error ? error.message : 'Execution failed',
        execution_time: 0,
        memory_used: 0
      })
    } finally {
      setIsExecuting(false)
    }
  }

  // Send chat message
  const sendChatMessage = () => {
    if (chatInput.trim() && wsClient) {
      wsClient.sendChatMessage(chatInput)
      setChatInput('')
    }
  }

  // Handle language change with template switching
  const handleLanguageChange = (newLanguage: string) => {
    setCurrentLanguage(newLanguage)
    
    // Switch to language template
    const template = LANGUAGE_TEMPLATES[newLanguage as keyof typeof LANGUAGE_TEMPLATES] || LANGUAGE_TEMPLATES.python
    setCode(template)
    
    // Notify parent component about language change
    onLanguageChange?.(newLanguage)
    onCodeChange?.(template)
  }

  // Reset to current language template
  const handleReset = () => {
    const template = LANGUAGE_TEMPLATES[currentLanguage as keyof typeof LANGUAGE_TEMPLATES] || LANGUAGE_TEMPLATES.python
    setCode(template)
    onCodeChange?.(template)
    
    // Clear execution result when resetting
    setExecutionResult(null)
    
    // Clear chat if in collaboration mode
    if (collaboration) {
      setChatInput('')
    }
  }

  // Language options with descriptions
  const languageOptions = [
    { value: 'python', label: 'Python', description: 'High-level programming language with dynamic typing', version: 'Python 3.8' },
    { value: 'javascript', label: 'JavaScript', description: 'JavaScript runtime for server-side development', version: 'Node.js' },
    { value: 'java', label: 'Java', description: 'Object-oriented programming language', version: 'Java 13' },
    { value: 'cpp', label: 'C++', description: 'High-performance systems programming', version: 'C++17' }
  ]

  const currentLanguageInfo = languageOptions.find(lang => lang.value === currentLanguage)

  return (
    <div className="h-full flex flex-col">
      {/* Editor Header */}
      <div className="flex items-center justify-between p-4 border-b bg-gray-50 dark:bg-gray-800">
        <div className="flex items-center gap-4">
          <h3 className="font-semibold">Code Editor</h3>
          
          {/* Language Selector */}
          <div className="flex items-center gap-2">
            <select
              value={currentLanguage}
              onChange={(e) => handleLanguageChange(e.target.value)}
              className="px-3 py-1 border rounded-md text-sm bg-white dark:bg-gray-700"
            >
              {languageOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {currentLanguageInfo && (
              <Badge variant="secondary" className="text-xs">
                {currentLanguageInfo.version}
              </Badge>
            )}
          </div>
          
          {collaboration && (
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              <Badge variant="secondary">
                {connectedUsers.length + 1} online
              </Badge>
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          {collaboration && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowChat(!showChat)}
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              Chat
            </Button>
          )}
          
          <Button
            variant="outline"
            size="sm"
            onClick={handleReset}
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset
          </Button>
          
          {!hideRunButton && (
            <Button
              onClick={handleExecute}
              disabled={isExecuting || !code.trim()}
              size="sm"
            >
              {isExecuting ? (
                <Square className="w-4 h-4 mr-2" />
              ) : (
                <Play className="w-4 h-4 mr-2" />
              )}
              {isExecuting ? 'Stop' : 'Run'}
            </Button>
          )}
        </div>
      </div>

      {/* Editor */}
      <div 
        className="flex-1 min-h-0 bg-white dark:bg-gray-800 relative border border-gray-300 dark:border-gray-600 overflow-hidden" 
        style={{ 
          height: 'calc(100% - 80px)',
          minHeight: '300px'
        }}
      >
        <Editor
          height="100%"
          defaultLanguage={currentLanguage}
          language={currentLanguage}
          value={code}
          onChange={handleCodeChange}
          onMount={(editor) => {
            editorRef.current = editor
            console.log('Monaco editor mounted successfully')
            // Force layout update
            setTimeout(() => {
              editor.layout()
            }, 100)
          }}
          theme={theme}
          options={{
            minimap: { enabled: true },
            fontSize: 14,
            lineNumbers: 'on',
            roundedSelection: false,
            scrollBeyondLastLine: true,
            readOnly: readOnly,
            automaticLayout: true,
            wordWrap: 'on',
            suggestOnTriggerCharacters: true,
            quickSuggestions: true,
            parameterHints: { enabled: true },
            autoIndent: 'full',
            formatOnPaste: true,
            formatOnType: true,
            scrollbar: {
              vertical: 'visible',
              horizontal: 'visible',
              verticalScrollbarSize: 14,
              horizontalScrollbarSize: 14,
              useShadows: false,
              verticalHasArrows: false,
              horizontalHasArrows: false,
            },
            overviewRulerBorder: false,
            overviewRulerLanes: 0,
            hideCursorInOverviewRuler: true,
            renderLineHighlight: 'all',
            selectOnLineNumbers: true,
            glyphMargin: true,
            folding: true,
            lineDecorationsWidth: 20,
            lineNumbersMinChars: 3,
            renderValidationDecorations: 'on',
            renderWhitespace: 'selection',
            guides: {
              indentation: true,
              bracketPairs: true,
            },
            bracketPairColorization: {
              enabled: true,
            },
            colorDecorators: true,
          }}
        />
        
        {/* Fallback textarea in case Monaco doesn't load */}
        <div className="hidden">
          <textarea
            value={code}
            onChange={(e) => handleCodeChange(e.target.value)}
            className="w-full h-full p-4 font-mono text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border-0 resize-none"
            placeholder="Monaco Editor failed to load. Using fallback textarea..."
          />
        </div>
      </div>
    </div>
  )
} 