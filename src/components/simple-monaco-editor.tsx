"use client"

import { useState, useRef, useEffect } from 'react'
import dynamic from 'next/dynamic'
import type { Editor } from '@monaco-editor/react'

// Dynamically import Monaco Editor to avoid SSR issues
const MonacoEditor = dynamic(() => import('@monaco-editor/react').then(mod => ({ default: mod.Editor })), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-slate-600 dark:text-slate-400">Loading Monaco Editor...</p>
      </div>
    </div>
  )
})

// Dynamically import monaco to avoid SSR issues
let monaco: any = null
if (typeof window !== 'undefined') {
  import('monaco-editor').then(mod => {
    monaco = mod
  })
}

interface SimpleMonacoEditorProps {
  initialCode?: string
  language?: string
  theme?: 'vs-dark' | 'vs-light'
  onCodeChange?: (code: string) => void
}

export default function SimpleMonacoEditor({
  initialCode = 'console.log("Hello, World!");',
  language = 'javascript',
  theme = 'vs-dark',
  onCodeChange
}: SimpleMonacoEditorProps) {
  const [code, setCode] = useState(initialCode)
  const editorRef = useRef<any>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const handleEditorDidMount = (editor: any) => {
    editorRef.current = editor
    console.log('✅ Simple Monaco editor mounted successfully')
    
    // Add keyboard shortcuts for better navigation (only if monaco is loaded)
    if (monaco) {
      editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyG, () => {
        const lineNumber = prompt('Go to line:')
        if (lineNumber) {
          const line = parseInt(lineNumber)
          if (!isNaN(line) && line > 0) {
            editor.revealLineInCenter(line)
            editor.setPosition({ lineNumber: line, column: 1 })
          }
        }
      })
    }
    
    // Force layout update after mount
    setTimeout(() => {
      editor.layout()
      editor.focus()
    }, 100)
  }

  const handleEditorChange = (value: string | undefined) => {
    if (value !== undefined) {
      setCode(value)
      onCodeChange?.(value)
    }
  }

  // Handle container resize with ResizeObserver
  useEffect(() => {
    if (!containerRef.current) return

    const resizeObserver = new ResizeObserver(() => {
      if (editorRef.current) {
        // Use requestAnimationFrame to ensure DOM updates are complete
        requestAnimationFrame(() => {
          editorRef.current.layout()
        })
      }
    })

    resizeObserver.observe(containerRef.current)

    return () => {
      resizeObserver.disconnect()
    }
  }, [])

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (editorRef.current) {
        requestAnimationFrame(() => {
          editorRef.current.layout()
        })
      }
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Update code when initialCode changes
  useEffect(() => {
    if (initialCode !== code) {
      setCode(initialCode)
    }
  }, [initialCode])

  return (
    <div className="w-full h-full flex flex-col border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
      <div className="bg-slate-50 dark:bg-slate-800 px-4 py-2 border-b border-slate-200 dark:border-slate-700 flex-shrink-0">
        <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300">
          Code Editor ({language.toUpperCase()})
        </h3>
      </div>
      
      <div ref={containerRef} className="flex-1 min-h-0 relative">
        <MonacoEditor
          height="100%"
          defaultLanguage={language}
          language={language}
          value={code}
          onChange={handleEditorChange}
          onMount={handleEditorDidMount}
          theme={theme}
          options={{
            minimap: { enabled: true },
            fontSize: 14,
            lineNumbers: 'on',
            roundedSelection: false,
            scrollBeyondLastLine: true,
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
      </div>
      
      <div className="bg-slate-50 dark:bg-slate-800 px-4 py-2 border-t border-slate-200 dark:border-slate-700 flex-shrink-0">
        <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center space-x-4">
            <span>Characters: {code.length}</span>
            <span>Lines: {code.split('\n').length}</span>
          </div>
          <div className="flex items-center space-x-2">
            <span>Language: {language.toUpperCase()}</span>
            <span>Theme: {theme === 'vs-dark' ? 'Dark' : 'Light'}</span>
          </div>
        </div>
      </div>
    </div>
  )
} 