"use client"

import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Play, 
  RotateCcw, 
  Download, 
  Upload, 
  Save, 
  FileText, 
  Settings, 
  Share2,
  Clock,
  Cpu,
  HardDrive,
  CheckCircle,
  XCircle,
  AlertCircle,
  Zap,
  Code,
  Terminal,
  History,
  BookOpen,
  Palette,
  Keyboard,
  HelpCircle,
  ArrowLeft,
  Plus,
  Sparkles,
  Lightbulb,
  Target,
  BarChart3,
  GitBranch,
  Layers,
  Sparkle
} from 'lucide-react'
import MonacoEditor from '@/components/monaco-editor'
import SimpleMonacoEditor from '@/components/simple-monaco-editor'
import { backendAPI } from '@/lib/backend'
import { KeyboardShortcuts } from '@/components/ui/keyboard-shortcuts'
import { CodeSnippets } from '@/components/ui/code-snippets'
import { LanguageSelector } from '@/components/ui/language-selector'
import { CODE_SNIPPETS, type CodeSnippet } from '@/lib/snippets-data'
import Link from 'next/link'

interface CodeFile {
  id: string
  name: string
  language: string
  code: string
  lastModified: Date
}

interface ExecutionHistory {
  id: string
  code: string
  language: string
  output: string
  error?: string
  executionTime: number
  memoryUsed: number
  timestamp: Date
  status: 'success' | 'error' | 'timeout'
}

export function CodeEditorContent() {
  const [files, setFiles] = useState<CodeFile[]>([
    {
      id: '1',
      name: 'main.py',
      language: 'python',
      code: `# Welcome to CodeCraft Editor! ✨

# Write your Python code here
print("Hello from CodeCraft!")

# Example: Calculate fibonacci
def fibonacci(n):
    """Calculate the nth Fibonacci number"""
    if n <= 1:
        return n
    return fibonacci(n-1) + fibonacci(n-2)

# Test the function
for i in range(10):
    print(f"F({i}) = {fibonacci(i)}")

# Example: List comprehension
squares = [x**2 for x in range(5)]
print(f"Squares: {squares}")`,
      lastModified: new Date()
    }
  ])
  
  const [activeFileId, setActiveFileId] = useState('1')
  const [output, setOutput] = useState('')
  const [loading, setLoading] = useState(false)
  const [executionTime, setExecutionTime] = useState(0)
  const [memoryUsed, setMemoryUsed] = useState(0)
  const [executionHistory, setExecutionHistory] = useState<ExecutionHistory[]>([])
  const [showHistory, setShowHistory] = useState(false)
  const [showSnippets, setShowSnippets] = useState(false)
  const [theme, setTheme] = useState<'vs-dark' | 'vs-light'>('vs-dark')
  const [autoSave, setAutoSave] = useState(true)
  const [showWelcome, setShowWelcome] = useState(true)

  const activeFile = files.find(f => f.id === activeFileId)

  // Auto-save functionality
  useEffect(() => {
    if (autoSave && activeFile) {
      const timer = setTimeout(() => {
        updateFile(activeFileId, activeFile.code)
        console.log('💾 Auto-saved:', activeFile.name)
      }, 2000)
      return () => clearTimeout(timer)
    }
  }, [activeFile?.code, autoSave, activeFileId])

  const updateFile = useCallback((fileId: string, newCode: string) => {
    setFiles(prev => prev.map(file => 
      file.id === fileId 
        ? { ...file, code: newCode, lastModified: new Date() }
        : file
    ))
  }, [])

  const createNewFile = useCallback((language: string = 'python') => {
    const newFile: CodeFile = {
      id: Date.now().toString(),
      name: `untitled_${files.length + 1}.${language === 'python' ? 'py' : language === 'javascript' ? 'js' : 'txt'}`,
      language,
      code: getDefaultCode(language),
      lastModified: new Date()
    }
    setFiles(prev => [...prev, newFile])
    setActiveFileId(newFile.id)
  }, [files.length])

  const getDefaultCode = (language: string): string => {
    const templates = {
      python: `# Welcome to CodeCraft Editor! ✨

# Write your Python code here
print("Hello from CodeCraft!")

# Example: Calculate fibonacci
def fibonacci(n):
    """Calculate the nth Fibonacci number"""
    if n <= 1:
        return n
    return fibonacci(n-1) + fibonacci(n-2)

# Test the function
for i in range(10):
    print(f"F({i}) = {fibonacci(i)}")`,
      
      javascript: `// Welcome to CodeCraft Editor! ✨

// Write your JavaScript code here
console.log("Hello from CodeCraft!");

// Example: Calculate fibonacci
function fibonacci(n) {
    if (n <= 1) {
        return n;
    }
    return fibonacci(n-1) + fibonacci(n-2);
}

// Test the function
for (let i = 0; i < 10; i++) {
    console.log(\`F(\${i}) = \${fibonacci(i)}\`);
}`,
      
      java: `public class Main {
    public static int fibonacci(int n) {
        if (n <= 1) {
            return n;
        }
        return fibonacci(n-1) + fibonacci(n-2);
    }
    
    public static void main(String[] args) {
        System.out.println("Hello from CodeCraft!");
        
        for (int i = 0; i < 10; i++) {
            System.out.println("F(" + i + ") = " + fibonacci(i));
        }
    }
}`,
      
      cpp: `#include <iostream>
using namespace std;

int fibonacci(int n) {
    if (n <= 1) {
        return n;
    }
    return fibonacci(n-1) + fibonacci(n-2);
}

int main() {
    cout << "Hello from CodeCraft!" << endl;
    
    for (int i = 0; i < 10; i++) {
        cout << "F(" << i << ") = " << fibonacci(i) << endl;
    }
    return 0;
}`
    }
    
    return templates[language as keyof typeof templates] || templates.python
  }

  const executeCode = async () => {
    if (!activeFile) return
    
    setLoading(true)
    setOutput('')
    
    try {
      const startTime = Date.now()
      const result = await backendAPI.executeCode({
        code: activeFile.code,
        language: activeFile.language,
        test_cases: []
      })
      const endTime = Date.now()
      const executionTimeMs = endTime - startTime
      
      if (result.status === 'completed') {
        setOutput(result.output || 'No output')
        setExecutionTime(executionTimeMs)
        setMemoryUsed(result.memory_used || 0)
        
        // Add to history
        const historyEntry: ExecutionHistory = {
          id: Date.now().toString(),
          code: activeFile.code,
          language: activeFile.language,
          output: result.output || '',
          executionTime: executionTimeMs,
          memoryUsed: result.memory_used || 0,
          timestamp: new Date(),
          status: 'success'
        }
        setExecutionHistory(prev => [historyEntry, ...prev.slice(0, 9)]) // Keep last 10
      } else {
        setOutput(`Error: ${result.error || 'Execution failed'}`)
        setExecutionTime(executionTimeMs)
        setMemoryUsed(0)
        
        // Add error to history
        const historyEntry: ExecutionHistory = {
          id: Date.now().toString(),
          code: activeFile.code,
          language: activeFile.language,
          output: '',
          error: result.error || 'Execution failed',
          executionTime: executionTimeMs,
          memoryUsed: 0,
          timestamp: new Date(),
          status: 'error'
        }
        setExecutionHistory(prev => [historyEntry, ...prev.slice(0, 9)])
      }
    } catch (error) {
      setOutput('Error: Failed to connect to execution service')
      console.error('Execution error:', error)
      setExecutionTime(0)
      setMemoryUsed(0)
    } finally {
      setLoading(false)
    }
  }

  const resetCode = () => {
    if (activeFile) {
      updateFile(activeFileId, getDefaultCode(activeFile.language))
    }
    setOutput('')
    setExecutionTime(0)
    setMemoryUsed(0)
  }

  const saveCode = () => {
    if (activeFile) {
      const blob = new Blob([activeFile.code], { type: 'text/plain' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = activeFile.name
      a.click()
      URL.revokeObjectURL(url)
    }
  }

  const loadCode = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.py,.js,.java,.cpp,.txt,.html,.css,.json'
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (file) {
        const reader = new FileReader()
        reader.onload = (e) => {
          const content = e.target?.result as string
          const language = getLanguageFromExtension(file.name)
          
          // Create new file and get its ID
          const newFileId = Date.now().toString()
          const newFile: CodeFile = {
            id: newFileId,
            name: file.name,
            language,
            code: content,
            lastModified: new Date()
          }
          
          // Add to files array and set as active
          setFiles(prev => [...prev, newFile])
          setActiveFileId(newFileId)
          
          console.log('✅ File loaded:', file.name, 'Language:', language, 'Content length:', content.length)
        }
        reader.onerror = () => {
          console.error('❌ Error reading file:', file.name)
          alert('Error reading file. Please try again.')
        }
        reader.readAsText(file)
      }
    }
    input.click()
  }

  const getLanguageFromExtension = (filename: string): string => {
    const ext = filename.split('.').pop()?.toLowerCase()
    const languageMap: Record<string, string> = {
      'py': 'python',
      'js': 'javascript',
      'java': 'java',
      'cpp': 'cpp',
      'c': 'cpp',
      'html': 'html',
      'css': 'css',
      'json': 'json',
      'txt': 'plaintext'
    }
    return languageMap[ext || ''] || 'python'
  }

  const shareCode = () => {
    if (activeFile) {
      const shareData = {
        title: 'CodeCraft Editor',
        text: `Check out this code I wrote in CodeCraft Editor!`,
        url: window.location.href
      }
      
      if (navigator.share) {
        navigator.share(shareData)
      } else {
        // Fallback: copy to clipboard
        navigator.clipboard.writeText(activeFile.code)
        alert('Code copied to clipboard!')
      }
    }
  }

  const getExecutionStatusIcon = () => {
    if (loading) return <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500" />
    if (output && !output.includes('Error')) return <CheckCircle className="h-4 w-4 text-green-500" />
    if (output && output.includes('Error')) return <XCircle className="h-4 w-4 text-red-500" />
    return <AlertCircle className="h-4 w-4 text-gray-400" />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex flex-col">
      {/* Welcome Banner */}
      {showWelcome && (
        <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 text-white">
          <div className="container mx-auto px-4 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Sparkles className="h-5 w-5" />
                <div>
                  <h2 className="font-semibold">Welcome to CodeCraft Editor! ✨</h2>
                  <p className="text-sm text-blue-100">Write, execute, and test your code in real-time with multi-language support</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowWelcome(false)}
                className="text-white hover:bg-white/10"
              >
                <XCircle className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Header */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Left side - Navigation */}
            <div className="flex items-center space-x-4">
              <Link href="/dashboard">
                <Button variant="ghost" size="sm" className="hover:bg-slate-100 dark:hover:bg-slate-800">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Dashboard
                </Button>
              </Link>
              
              <div className="h-6 w-px bg-slate-300 dark:bg-slate-600" />
              
              <div className="flex items-center space-x-2">
                <Code className="h-5 w-5 text-blue-600" />
                <div>
                  <h1 className="text-lg font-semibold text-slate-900 dark:text-white">
                    CodeCraft Editor
                  </h1>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Multi-language IDE
                  </p>
                </div>
              </div>
            </div>
            
            {/* Center - Quick Actions */}
            <div className="flex items-center space-x-2">
              <Button
                onClick={executeCode}
                disabled={loading || !activeFile}
                size="sm"
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg"
              >
                <Play className="h-4 w-4 mr-2" />
                {loading ? 'Running...' : 'Run Code'}
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={resetCode}
                className="hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                Reset
              </Button>
            </div>
            
            {/* Right side - Settings */}
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setTheme(theme === 'vs-dark' ? 'vs-light' : 'vs-dark')}
                className="hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Palette className="h-4 w-4 mr-2" />
                {theme === 'vs-dark' ? 'Light' : 'Dark'}
              </Button>
              
              <Button
                variant={autoSave ? "default" : "outline"}
                size="sm"
                onClick={() => setAutoSave(!autoSave)}
                className={autoSave ? 'bg-green-600 hover:bg-green-700 text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}
              >
                <Save className="h-4 w-4 mr-2" />
                Auto-save
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Enhanced File Tabs */}
        <div className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center space-x-2 overflow-x-auto">
              {files.map((file) => (
                <button
                  key={file.id}
                  onClick={() => setActiveFileId(file.id)}
                  className={`flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                    activeFileId === file.id
                      ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <FileText className="h-4 w-4" />
                  <span>{file.name}</span>
                  <Badge variant="secondary" className="text-xs">
                    {file.language.toUpperCase()}
                  </Badge>
                </button>
              ))}
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => createNewFile()}
                className="hover:bg-slate-100 dark:hover:bg-slate-800/50"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            
            <div className="flex items-center space-x-2">
              <LanguageSelector
                currentLanguage={activeFile?.language || 'python'}
                onLanguageChange={(language) => {
                  if (activeFile) {
                    // Create new file with selected language
                    createNewFile(language)
                  }
                }}
              />
              
              <Button
                variant="outline"
                size="sm"
                onClick={loadCode}
                className="hover:bg-slate-100 dark:hover:bg-slate-800/50"
              >
                <Upload className="h-4 w-4 mr-2" />
                Load
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={saveCode}
                className="hover:bg-slate-100 dark:hover:bg-slate-800/50"
              >
                <Download className="h-4 w-4 mr-2" />
                Save
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={shareCode}
                className="hover:bg-slate-100 dark:hover:bg-slate-800/50"
              >
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
            </div>
          </div>
        </div>

        {/* Editor and Output Layout */}
        <div className="flex-1 flex overflow-hidden">
          {/* Editor Panel */}
          <div className="flex-1 flex flex-col min-w-0">
            <div className="flex-1 bg-white dark:bg-slate-900 rounded-lg m-4 shadow-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
              {activeFile ? (
                <SimpleMonacoEditor
                  initialCode={activeFile.code}
                  language={activeFile.language}
                  theme={theme}
                  onCodeChange={(code) => updateFile(activeFileId, code)}
                />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-slate-600 dark:text-slate-400">Loading editor...</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Output Panel */}
          <div className="w-96 bg-white dark:bg-slate-900 rounded-lg m-4 shadow-lg border border-slate-200 dark:border-slate-700 flex flex-col overflow-hidden">
            <div className="p-4 border-b border-slate-200 dark:border-slate-700 bg-gradient-to-r from-slate-50 to-blue-50 dark:from-slate-800 dark:to-slate-700">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <Terminal className="h-5 w-5 text-blue-600" />
                  <h3 className="font-semibold text-slate-900 dark:text-white">Output</h3>
                </div>
                
                <div className="flex items-center space-x-2">
                  {executionTime > 0 && (
                    <div className="flex items-center space-x-1 text-xs text-slate-500">
                      <Clock className="h-3 w-3" />
                      <span>{executionTime}ms</span>
                    </div>
                  )}
                  
                  {memoryUsed > 0 && (
                    <div className="flex items-center space-x-1 text-xs text-slate-500">
                      <HardDrive className="h-3 w-3" />
                      <span>{memoryUsed} KB</span>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Execution Status */}
              <div className="flex items-center space-x-4 text-sm">
                <div className="flex items-center space-x-2">
                  {getExecutionStatusIcon()}
                  <span className="text-slate-600 dark:text-slate-400">
                    {loading ? 'Running...' : output ? 'Completed' : 'Ready'}
                  </span>
                </div>
                
                {activeFile && (
                  <Badge variant="outline" className="text-xs">
                    {activeFile.language.toUpperCase()}
                  </Badge>
                )}
              </div>
            </div>
            
            <div className="flex-1 p-4 overflow-auto bg-slate-900">
              <div className="h-full bg-slate-900 text-green-400 p-4 rounded-lg font-mono text-sm overflow-auto border border-slate-700">
                {loading ? (
                  <div className="flex items-center space-x-3">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-400"></div>
                    <span className="text-green-400">Executing code...</span>
                  </div>
                ) : output ? (
                  <div>
                    <pre className="whitespace-pre-wrap text-green-400">{output}</pre>
                  </div>
                ) : (
                  <div className="text-slate-500 flex items-center space-x-2">
                    <Lightbulb className="h-4 w-4" />
                    <span>Click "Run Code" to execute your code</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Status Bar */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border-t border-slate-200 dark:border-slate-700 px-4 py-3">
        <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-400">
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2">
              <Code className="h-4 w-4" />
              <span>Language: {activeFile?.language.toUpperCase() || 'Unknown'}</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <FileText className="h-4 w-4" />
              <span>Lines: {activeFile?.code.split('\n').length || 0}</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <Target className="h-4 w-4" />
              <span>Chars: {activeFile?.code.length || 0}</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2">
              <Save className={`h-4 w-4 ${autoSave ? 'text-green-500' : 'text-slate-400'}`} />
              <span className={autoSave ? 'text-green-600 dark:text-green-400' : ''}>
                Auto-save: {autoSave ? 'ON' : 'OFF'}
              </span>
            </div>
            
            <div className="flex items-center space-x-2">
              <Palette className="h-4 w-4" />
              <span>Theme: {theme === 'vs-dark' ? 'Dark' : 'Light'}</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <Sparkle className="h-4 w-4 text-blue-500" />
              <span className="text-blue-600 dark:text-blue-400">CodeCraft v1.0</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 