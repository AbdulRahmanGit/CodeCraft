"use client"

import { useState, useCallback, useRef, useEffect } from 'react'
import { ProtectedRoute } from '@/components/protected-route'
import EnhancedMonacoEditor from '@/components/enhanced-monaco-editor'
import EnhancedLanguageSelector from '@/components/ui/enhanced-language-selector'
import FileManagementDialog, { FileMetadata, generateSmartFilename } from '@/components/ui/file-management-dialog'
// Removed ResizablePanels import - using simple layout now
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Play, 
  Square, 
  Save, 
  FileText, 
  Settings, 
  Terminal,
  Folder,
  Download,
  Upload,
  RotateCcw,
  Maximize2,
  Zap,
  Clock,
  HardDrive,
  CheckCircle,
  XCircle,
  AlertCircle,
  Code2,
  Palette,
  Layout
} from 'lucide-react'
import { backendAPI } from '@/lib/backend'

interface ExecutionResult {
  status: 'completed' | 'error' | 'running'
  output?: string
  error?: string
  execution_time?: number
  memory_used?: number
  test_results?: Array<{
    test_case: number
    status: 'passed' | 'failed'
    output: string
    expected: string
  }>
}

interface CodeFile {
  id: string
  name: string
  language: string
  content: string
  lastModified: Date
  saved: boolean
}

export default function EnhancedEditorPage() {
  // Core state
  const [files, setFiles] = useState<CodeFile[]>([
    {
      id: '1',
      name: 'main.py',
      language: 'python',
      content: `# Welcome to CodeCraft Enhanced Editor! 🚀

def fibonacci(n):
    """Calculate the nth Fibonacci number using dynamic programming"""
    if n <= 1:
        return n
    
    # Use dynamic programming for efficiency
    dp = [0, 1]
    for i in range(2, n + 1):
        dp.append(dp[i-1] + dp[i-2])
    
    return dp[n]

def main():
    print("🐍 Python Fibonacci Calculator")
    print("=" * 30)
    
    # Calculate first 10 Fibonacci numbers
    for i in range(10):
        result = fibonacci(i)
        print(f"F({i}) = {result}")
    
    # Performance test
    import time
    start = time.time()
    large_fib = fibonacci(30)
    end = time.time()
    
    print(f"\\nF(30) = {large_fib}")
    print(f"Execution time: {(end - start) * 1000:.2f}ms")

if __name__ == "__main__":
    main()`,
      lastModified: new Date(),
      saved: true
    }
  ])
  
  const [activeFileId, setActiveFileId] = useState('1')
  const [isExecuting, setIsExecuting] = useState(false)
  const [executionResult, setExecutionResult] = useState<ExecutionResult | null>(null)
  const [theme, setTheme] = useState<'vs-dark' | 'vs-light'>('vs-dark')
  const [autoSave, setAutoSave] = useState(true)
  const [showFileDialog, setShowFileDialog] = useState(false)
  const [fileDialogMode, setFileDialogMode] = useState<'save' | 'load' | 'saveAs'>('save')
  const [isFullscreen, setIsFullscreen] = useState(false)
  
  // Auto-save management
  const autoSaveTimeoutRef = useRef<NodeJS.Timeout>()
  const activeFile = files.find(f => f.id === activeFileId)

  // Local storage-based code persistence
  const saveToLocalStorage = useCallback(async (fileId: string, content: string) => {
    try {
      const key = `codecraft_file_${fileId}`
      localStorage.setItem(key, JSON.stringify({
        content,
        timestamp: Date.now(),
        fileId
      }))
      return true
    } catch (error) {
      console.error('Failed to save to localStorage:', error)
      return false
    }
  }, [])

  const loadFromLocalStorage = useCallback(async (fileId: string): Promise<string | null> => {
    try {
      const key = `codecraft_file_${fileId}`
      const saved = localStorage.getItem(key)
      if (saved) {
        const data = JSON.parse(saved)
        return data.content
      }
      return null
    } catch (error) {
      console.error('Failed to load from localStorage:', error)
      return null
    }
  }, [])

  // File operations
  const updateFileContent = useCallback((fileId: string, content: string) => {
    console.log('🔄 updateFileContent called:', { fileId, contentLength: content.length, contentPreview: content.substring(0, 100) })
    
    setFiles(prev => prev.map(file => 
      file.id === fileId 
        ? { ...file, content, lastModified: new Date(), saved: false }
        : file
    ))

    // Auto-save logic
    if (autoSave) {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current)
      }
      
      autoSaveTimeoutRef.current = setTimeout(() => {
        console.log('🔄 Auto-saving file:', fileId)
        saveToLocalStorage(fileId, content)
        setFiles(prev => prev.map(file => 
          file.id === fileId 
            ? { ...file, saved: true }
            : file
        ))
      }, 2000) // 2 second delay
    }
  }, [autoSave, saveToLocalStorage])

  // Switch active file
  const switchToFile = useCallback((fileId: string) => {
    setActiveFileId(fileId)
    console.log('Switched to file:', fileId)
  }, [])

  // Close file
  const closeFile = useCallback((fileId: string) => {
    setFiles(prev => {
      const filtered = prev.filter(f => f.id !== fileId)
      if (filtered.length === 0) {
        // Create a new default file if all files are closed
        const newFile: CodeFile = {
          id: Date.now().toString(),
          name: 'untitled.js',
          language: 'javascript',
          content: getDefaultCodeForLanguage('javascript'),
          lastModified: new Date(),
          saved: false
        }
        setActiveFileId(newFile.id)
        return [newFile]
      } else {
        // Switch to first remaining file if current was closed
        if (fileId === activeFileId) {
          setActiveFileId(filtered[0].id)
        }
        return filtered
      }
    })
  }, [activeFileId])

  const saveFile = useCallback(async (filename: string, content: string): Promise<boolean> => {
    try {
      console.log('💾 saveFile called:', { filename, contentLength: content.length, contentPreview: content.substring(0, 100) })
      
      // Create new file or update existing
      const existingFile = files.find(f => f.name === filename)
      
      if (existingFile) {
        console.log('📝 Updating existing file:', existingFile.id)
        setFiles(prev => prev.map(file => 
          file.id === existingFile.id
            ? { ...file, content, saved: true, lastModified: new Date() }
            : file
        ))
        
        // Save to localStorage with existing file ID
        await saveToLocalStorage(existingFile.id, content)
      } else {
        const newFileId = Date.now().toString()
        console.log('📄 Creating new file:', newFileId)
        const newFile: CodeFile = {
          id: newFileId,
          name: filename,
          language: activeFile?.language || 'javascript',
          content,
          lastModified: new Date(),
          saved: true
        }
        setFiles(prev => [...prev, newFile])
        setActiveFileId(newFile.id)
        
        // Save to localStorage with new file ID
        await saveToLocalStorage(newFileId, content)
      }
      
      console.log('✅ File saved successfully')
      return true
    } catch (error) {
      console.error('Save failed:', error)
      return false
    }
  }, [files, activeFile, saveToLocalStorage])

  const loadFile = useCallback((fileMetadata: FileMetadata) => {
    const newFile: CodeFile = {
      id: Date.now().toString(),
      name: fileMetadata.name,
      language: fileMetadata.language,
      content: fileMetadata.content,
      lastModified: fileMetadata.lastModified,
      saved: true
    }
    
    setFiles(prev => [...prev, newFile])
    setActiveFileId(newFile.id)
  }, [])

  const createNewFile = useCallback((language: string = 'javascript') => {
    // Generate unique filename
    let counter = 1
    let fileName = `untitled${counter}`
    while (files.some(f => f.name.startsWith(fileName))) {
      counter++
      fileName = `untitled${counter}`
    }
    
    // Add appropriate extension
    const extensions: Record<string, string> = {
      python: '.py',
      javascript: '.js',
      java: '.java',
      cpp: '.cpp'
    }
    
    const fullFileName = fileName + (extensions[language] || '.txt')
    
    const newFile: CodeFile = {
      id: Date.now().toString(),
      name: fullFileName,
      language,
      content: getDefaultCodeForLanguage(language),
      lastModified: new Date(),
      saved: false
    }
    
    setFiles(prev => [...prev, newFile])
    setActiveFileId(newFile.id)
    console.log('Created new file:', fullFileName)
  }, [files])

  const changeLanguage = useCallback((language: string) => {
    if (activeFile) {
      const smartFilename = generateSmartFilename(activeFile.content, language)
      setFiles(prev => prev.map(file => 
        file.id === activeFileId
          ? { ...file, language, name: smartFilename, saved: false }
          : file
      ))
    }
  }, [activeFile, activeFileId])

  // Code execution
  const executeCode = useCallback(async () => {
    if (!activeFile || isExecuting) {
      console.log('Cannot execute: no active file or already executing')
      return
    }

    console.log('🚀 Executing code for file:', activeFile.name)
    console.log('📄 File content length:', activeFile.content.length)
    console.log('📄 File content preview:', activeFile.content.substring(0, 200))
    setIsExecuting(true)
    setExecutionResult({ status: 'running' })

    try {
      const result = await backendAPI.executeCode({
        code: activeFile.content,
        language: activeFile.language,
        test_cases: []
      })

      console.log('✅ Execution result:', result)

      setExecutionResult({
        status: result.status === 'completed' ? 'completed' : 'error',
        output: result.output,
        error: result.error,
        execution_time: typeof result.execution_time === 'number' ? result.execution_time : undefined,
        memory_used: typeof result.memory_used === 'number' ? result.memory_used : undefined,
        test_results: result.test_results?.map(test => ({
          test_case: test.test_case,
          status: (test.status === 'passed' || test.status === 'failed') ? test.status : 'failed',
          output: test.output,
          expected: test.expected
        }))
      })
    } catch (error) {
      console.error('❌ Execution error:', error)
      setExecutionResult({
        status: 'error',
        error: error instanceof Error ? error.message : 'Execution failed'
      })
    } finally {
      setIsExecuting(false)
    }
  }, [activeFile, isExecuting])

  // Utility functions
  const getDefaultCodeForLanguage = (language: string): string => {
    const templates: Record<string, string> = {
      python: `# Python code
print("Hello, World!")

def main():
    # Your code here
    pass

if __name__ == "__main__":
    main()`,
      
      javascript: `// JavaScript code
console.log("Hello, World!");

function main() {
    // Your code here
}

main();`,
      
      typescript: `// TypeScript code
console.log("Hello, World!");

function main(): void {
    // Your code here
}

main();`,
      
      java: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
        // Your code here
    }
}`,

      cpp: `#include <iostream>

int main() {
    std::cout << "Hello, World!" << std::endl;
    // Your code here
    return 0;
}`,

      csharp: `using System;

class Program {
    static void Main() {
        Console.WriteLine("Hello, World!");
        // Your code here
    }
}`,

      go: `package main

import "fmt"

func main() {
    fmt.Println("Hello, World!")
    // Your code here
}`,

      rust: `fn main() {
    println!("Hello, World!");
    // Your code here
}`
    }
    
    return templates[language] || templates.javascript
  }

  const getStatusIcon = () => {
    if (isExecuting) return <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500" />
    if (executionResult?.status === 'completed') return <CheckCircle className="h-4 w-4 text-green-500" />
    if (executionResult?.status === 'error') return <XCircle className="h-4 w-4 text-red-500" />
    return <AlertCircle className="h-4 w-4 text-slate-400" />
  }

  // Removed panel configuration - using simple fixed layout now

  return (
    <ProtectedRoute>
      <div className={`min-h-screen bg-slate-950 ${isFullscreen ? 'fixed inset-0 z-50' : ''}`}>
        {/* Main Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-slate-900 to-slate-800 border-b border-slate-700 shadow-lg">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-600 rounded-lg">
                <Code2 className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Enhanced Code Editor</h1>
                <p className="text-xs text-slate-400">Production-ready coding environment</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              {autoSave && (
                <div className="flex items-center space-x-1 px-2 py-1 bg-green-900/30 rounded-md border border-green-500/30">
                  <Zap className="h-3 w-3 text-green-400" />
                  <span className="text-xs text-green-400 font-medium">Auto-save</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setAutoSave(!autoSave)}
              className={`transition-all duration-200 ${
                autoSave 
                  ? 'border-green-500/50 text-green-400 bg-green-900/20 hover:bg-green-900/30' 
                  : 'border-slate-600 text-slate-400 hover:bg-slate-800'
              }`}
            >
              <Zap className="h-4 w-4 mr-2" />
              Auto-save
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="border-slate-600 text-slate-400 hover:bg-slate-800 transition-all duration-200"
            >
              <Maximize2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="h-[calc(100vh-5rem)] flex-1 flex flex-row gap-2 p-2">
          {/* Editor Panel - 80% width */}
          <div className="w-4/5 h-full">
            <div className="h-full flex flex-col bg-slate-900 rounded-lg overflow-hidden shadow-xl">
              {/* Editor Header */}
              <div className="flex items-center justify-between p-3 bg-gradient-to-r from-slate-800 to-slate-700 border-b border-slate-600">
                <div className="flex items-center space-x-3">
                                     {/* File Tabs */}
                   <div className="flex items-center space-x-1 max-w-md overflow-x-auto">
                     {files.map((file) => (
                       <button
                         key={file.id}
                         onClick={() => switchToFile(file.id)}
                         className={`flex items-center space-x-2 px-3 py-2 text-sm rounded-lg transition-all duration-200 whitespace-nowrap ${
                           activeFileId === file.id
                             ? 'bg-blue-600 text-white shadow-lg'
                             : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600 hover:text-white'
                         }`}
                       >
                         <FileText className="h-3 w-3" />
                         <span className="font-medium">{file.name}</span>
                         {!file.saved && (
                           <div className="w-1.5 h-1.5 bg-yellow-400 rounded-full animate-pulse" title="Unsaved changes" />
                         )}
                         {files.length > 1 && (
                           <button
                             onClick={(e) => {
                               e.stopPropagation()
                               closeFile(file.id)
                             }}
                             className="ml-1 text-slate-400 hover:text-red-400 transition-colors"
                             title="Close file"
                           >
                             ×
                           </button>
                         )}
                       </button>
                     ))}
                   </div>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => createNewFile()}
                    className="text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-all duration-200"
                    title="Create New File"
                  >
                    <FileText className="h-4 w-4" />
                  </Button>
                </div>

                <div className="flex items-center space-x-3">
                  <EnhancedLanguageSelector
                    currentLanguage={activeFile?.language || 'javascript'}
                    onLanguageChange={changeLanguage}
                    compact
                  />
                  
                                     {/* Run Button - Moved here for better visibility */}
                   <Button
                     variant="default"
                     size="sm"
                     onClick={(e) => {
                       e.preventDefault()
                       e.stopPropagation()
                       executeCode()
                     }}
                     disabled={isExecuting || !activeFile}
                     className={`transition-all duration-200 ${
                       isExecuting
                         ? 'bg-red-600 hover:bg-red-700 text-white'
                         : 'bg-green-600 hover:bg-green-700 text-white shadow-lg hover:shadow-xl'
                     }`}
                     title={isExecuting ? 'Stop Execution' : 'Run Code'}
                   >
                     {isExecuting ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                     <span className="ml-2 text-sm font-medium">
                       {isExecuting ? 'Stop' : 'Run'}
                     </span>
                   </Button>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setTheme(theme === 'vs-dark' ? 'vs-light' : 'vs-dark')}
                    className="text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-all duration-200"
                    title="Toggle Theme"
                  >
                    <Palette className="h-4 w-4" />
                  </Button>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setFileDialogMode('save')
                      setShowFileDialog(true)
                    }}
                    className="text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-all duration-200"
                    title="Save File"
                  >
                    <Save className="h-4 w-4" />
                  </Button>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setFileDialogMode('load')
                      setShowFileDialog(true)
                    }}
                    className="text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-all duration-200"
                    title="Load File"
                  >
                    <Upload className="h-4 w-4" />
                  </Button>
                </div>
              </div>

                             {/* Editor */}
               <div className="flex-1 relative min-h-0">
                 {activeFile && (
                   <EnhancedMonacoEditor
                     key={activeFileId} // Force re-render when switching files
                     initialCode={activeFile.content}
                     language={activeFile.language as any}
                     theme={theme}
                     onCodeChange={(code) => updateFileContent(activeFileId, code)}
                     onSave={async (filename, content) => {
                       console.log('🔄 Monaco Editor onSave called:', { filename, contentLength: content.length })
                       return await saveFile(filename, content)
                     }}
                     fileName={activeFile.name}
                     autoSave={false} // Disable Monaco's auto-save, let our page handle it
                     autoSaveInterval={2000}
                     showMinimap={true}
                     fontSize={15}
                     lineNumbers={true}
                     wordWrap={true}
                     className="h-full w-full"
                   />
                 )}
               </div>
            </div>
          </div>

          {/* Output Panel - 20% width */}
          <div className="w-1/5 h-full">
            <div className="h-full flex flex-col bg-slate-900 rounded-lg overflow-hidden shadow-xl">
              {/* Output Header */}
              <div className="flex items-center justify-between p-3 bg-gradient-to-r from-slate-800 to-slate-700 border-b border-slate-600">
                <div className="flex items-center space-x-3">
                  <div className="p-1.5 bg-green-600/20 rounded-md border border-green-500/30">
                    <Terminal className="h-4 w-4 text-green-400" />
                  </div>
                  <div>
                    <span className="text-sm font-semibold text-slate-200">Output</span>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setExecutionResult(null)}
                    className="text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-all duration-200"
                    title="Clear Output"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                </div>
              </div>

                             {/* Performance Metrics */}
               {(executionResult?.execution_time || executionResult?.memory_used) && (
                 <div className="flex items-center justify-between px-3 py-2 bg-slate-800/50 border-b border-slate-700 text-xs">
                   {executionResult?.execution_time && typeof executionResult.execution_time === 'number' && (
                     <div className="flex items-center space-x-1 px-2 py-1 bg-blue-900/30 rounded-md border border-blue-500/30">
                       <Clock className="h-3 w-3 text-blue-400" />
                       <span className="text-blue-400 font-medium">{executionResult.execution_time.toFixed(2)}ms</span>
                     </div>
                   )}
                   
                   {executionResult?.memory_used && typeof executionResult.memory_used === 'number' && (
                     <div className="flex items-center space-x-1 px-2 py-1 bg-purple-900/30 rounded-md border border-purple-500/30">
                       <HardDrive className="h-3 w-3 text-purple-400" />
                       <span className="text-purple-400 font-medium">{(executionResult.memory_used / 1024).toFixed(1)} KB</span>
                     </div>
                   )}
                 </div>
               )}

              {/* Status Bar */}
              <div className="flex items-center justify-between px-3 py-2 bg-slate-800/50 border-b border-slate-700">
                <div className="flex items-center space-x-2">
                  {getStatusIcon()}
                  <span className="text-xs font-medium text-slate-300">
                    {isExecuting ? 'Running...' : executionResult?.status || 'Ready'}
                  </span>
                </div>
                
                <div className="flex items-center space-x-2">
                  {activeFile && (
                    <Badge variant="outline" className="text-xs border-slate-600 text-slate-400">
                      {activeFile.language.toUpperCase()}
                    </Badge>
                  )}
                </div>
              </div>

              {/* Output Content */}
              <div className="flex-1 p-3 overflow-auto bg-gradient-to-br from-slate-950 to-slate-900 text-green-400 font-mono text-sm">
                {isExecuting ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="flex flex-col items-center space-y-3">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-400"></div>
                      <span className="text-slate-400 text-xs">Running...</span>
                    </div>
                  </div>
                ) : executionResult?.output || executionResult?.error ? (
                  <div className="space-y-2">
                    {executionResult.output && (
                      <div className="p-2 bg-green-900/20 border border-green-500/30 rounded-lg">
                        <div className="text-xs text-green-400 mb-1 font-semibold">OUTPUT:</div>
                        <pre className="whitespace-pre-wrap text-green-300 text-xs">
                          {executionResult.output}
                        </pre>
                      </div>
                    )}
                    {executionResult.error && (
                      <div className="p-2 bg-red-900/20 border border-red-500/30 rounded-lg">
                        <div className="text-xs text-red-400 mb-1 font-semibold">ERROR:</div>
                        <pre className="whitespace-pre-wrap text-red-300 text-xs">
                          {executionResult.error}
                        </pre>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center text-slate-500">
                      <Zap className="h-6 w-6 mx-auto mb-2 opacity-50" />
                      <p className="text-xs">Run code to see output</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* File Management Dialog */}
        {showFileDialog && (
          <FileManagementDialog
            isOpen={showFileDialog}
            onClose={() => setShowFileDialog(false)}
            onSave={saveFile}
            onLoad={loadFile}
            currentFile={activeFile ? {
              id: activeFile.id,
              name: activeFile.name,
              language: activeFile.language,
              content: activeFile.content,
              size: activeFile.content.length,
              lastModified: activeFile.lastModified,
              extension: '.' + activeFile.language
            } : undefined}
            mode={fileDialogMode}
          />
        )}
      </div>
    </ProtectedRoute>
  )
} 