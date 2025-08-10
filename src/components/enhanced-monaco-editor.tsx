"use client"

import { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import dynamic from 'next/dynamic'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Save, 
  FileText, 
  Settings, 
  Maximize2, 
  Minimize2,
  RotateCcw,
  Copy,
  Download,
  Upload,
  Palette,
  Zap
} from 'lucide-react'

// Dynamically import Monaco Editor to avoid SSR issues
const MonacoEditor = dynamic(() => import('@monaco-editor/react').then(mod => ({ default: mod.Editor })), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full bg-slate-900">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400 mx-auto mb-4"></div>
        <p className="text-slate-300">Loading Monaco Editor...</p>
      </div>
    </div>
  )
})

// Language configuration with proper extensions and syntax
const LANGUAGE_CONFIG = {
  python: { ext: '.py', icon: '🐍', color: 'bg-yellow-500' },
  javascript: { ext: '.js', icon: '🟨', color: 'bg-yellow-400' },
  java: { ext: '.java', icon: '☕', color: 'bg-orange-600' },
  cpp: { ext: '.cpp', icon: '⚡', color: 'bg-blue-600' }
} as const

type Language = keyof typeof LANGUAGE_CONFIG

interface EnhancedMonacoEditorProps {
  initialCode?: string
  language?: Language
  theme?: 'vs-dark' | 'vs-light'
  onCodeChange?: (code: string) => void
  onSave?: (code: string, filename: string) => Promise<boolean>
  fileName?: string
  autoSave?: boolean
  autoSaveInterval?: number
  readonly?: boolean
  showMinimap?: boolean
  fontSize?: number
  lineNumbers?: boolean
  wordWrap?: boolean
  className?: string
}

export default function EnhancedMonacoEditor({
  initialCode = '',
  language = 'javascript',
  theme = 'vs-dark',
  onCodeChange,
  onSave,
  fileName: initialFileName,
  autoSave = true,
  autoSaveInterval = 30000, // 30 seconds
  readonly = false,
  showMinimap = true,
  fontSize = 14,
  lineNumbers = true,
  wordWrap = true,
  className = ''
}: EnhancedMonacoEditorProps) {
  
  // State management
  const [code, setCode] = useState(initialCode)
  const [fileName, setFileName] = useState(initialFileName || `untitled${LANGUAGE_CONFIG[language].ext}`)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [lastSaved, setLastSaved] = useState<Date | null>(null)
  const [editorReady, setEditorReady] = useState(false)
  
  // Refs
  const editorRef = useRef<any>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const autoSaveTimeoutRef = useRef<NodeJS.Timeout>()
  const monaco = useRef<any>(null)
  
  // Load Monaco Editor configuration
  useEffect(() => {
    if (typeof window !== 'undefined') {
      import('monaco-editor').then(mod => {
        monaco.current = mod
      })
    }
  }, [])

  // Enhanced editor configuration
  const editorOptions = useMemo(() => ({
    // Core settings
    fontSize,
    fontFamily: '"JetBrains Mono", "Fira Code", "Cascadia Code", "Monaco", "Menlo", "Ubuntu Mono", monospace',
    fontLigatures: true,
    lineNumbers: lineNumbers ? 'on' as const : 'off' as const,
    lineNumbersMinChars: 4,
    lineDecorationsWidth: 10,
    readOnly: readonly,
    
    // Layout and responsiveness
    automaticLayout: true,
    scrollBeyondLastLine: false,
    smoothScrolling: true,
    cursorSmoothCaretAnimation: "on" as const,
    
    // Disable horizontal scrolling
    scrollBeyondLastColumn: 0,
    
    // Word wrap - enabled by default to prevent horizontal scrolling
    wordWrap: 'on' as const,
    wordWrapColumn: 120,
    wrappingIndent: 'indent' as const,
    
    // Minimap
    minimap: { 
      enabled: showMinimap,
      maxColumn: 120,
      renderCharacters: false,
      scale: 1
    },
    
    // Enhanced UX
    quickSuggestions: { other: true, comments: false, strings: false },
    parameterHints: { enabled: true },
    suggestOnTriggerCharacters: true,
    acceptSuggestionOnCommitCharacter: true,
    acceptSuggestionOnEnter: 'on' as const,
    
    // Visual enhancements
    renderLineHighlight: 'all' as const,
    renderWhitespace: 'selection' as const,
    renderControlCharacters: false,
    renderIndentGuides: true,
    guides: {
      indentation: true,
      bracketPairs: true,
      bracketPairsHorizontal: true,
      highlightActiveIndentation: true
    },
    
    // Bracket pair colorization
    bracketPairColorization: { enabled: true },
    
    // Scrollbar customization
    scrollbar: {
      vertical: 'visible' as const,
      horizontal: 'hidden' as const,
      verticalScrollbarSize: 12,
      horizontalScrollbarSize: 0,
      useShadows: false,
      verticalHasArrows: false,
      horizontalHasArrows: false,
      arrowSize: 11
    },
    
    // Selection and cursor
    selectOnLineNumbers: true,
    selectionHighlight: true,
    occurrencesHighlight: 'singleFile' as const,
    roundedSelection: false,
    cursorStyle: 'line' as const,
    cursorWidth: 3, // Make cursor thicker
    cursorBlinking: 'blink' as const,
    cursorSurroundingLines: 3, // Keep more lines around cursor
    
    // Folding
    folding: true,
    foldingStrategy: 'auto' as const,
    showFoldingControls: 'mouseover' as const,
    
    // Multi-cursor
    multiCursorModifier: 'ctrlCmd' as const,
    multiCursorMergeOverlapping: true,
    
    // Find widget
    find: {
      addExtraSpaceOnTop: false,
      autoFindInSelection: 'never' as const,
      seedSearchStringFromSelection: 'always' as const
    },
    
    // Performance optimizations
    contextmenu: true,
    mouseWheelZoom: true,
    fastScrollSensitivity: 5,
    mouseWheelScrollSensitivity: 1,
    
    // Code formatting
    formatOnPaste: true,
    formatOnType: true,
    autoIndent: 'full' as const,
    
    // Error handling
    renderValidationDecorations: 'on' as const,
    showUnused: true,
    
    // Accessibility
    accessibilitySupport: 'auto' as const,
    ariaLabel: `Code editor for ${language} language`,
    
    // Tab management
    insertSpaces: true,
    tabSize: language === 'python' ? 4 : 2,
    detectIndentation: true,
    
    // Hover
    hover: {
      enabled: true,
      delay: 300,
      sticky: true
    }
  }), [fontSize, lineNumbers, readonly, wordWrap, showMinimap, language])

  // Enhanced editor mount handler
  const handleEditorDidMount = useCallback((editor: any) => {
    editorRef.current = editor
    setEditorReady(true)
    
    // Configure editor with enhanced features
    if (monaco.current) {
      // Add custom commands
      editor.addCommand(monaco.current.KeyMod.CtrlCmd | monaco.current.KeyCode.KeyS, () => {
        handleSave()
      })
      
      editor.addCommand(monaco.current.KeyMod.CtrlCmd | monaco.current.KeyCode.KeyG, () => {
        const lineNumber = prompt('Go to line:')
        if (lineNumber) {
          const line = parseInt(lineNumber)
          if (!isNaN(line) && line > 0) {
            editor.revealLineInCenter(line)
            editor.setPosition({ lineNumber: line, column: 1 })
          }
        }
      })
      
      // Add format document command
      editor.addCommand(monaco.current.KeyMod.CtrlCmd | monaco.current.KeyMod.Shift | monaco.current.KeyCode.KeyF, () => {
        editor.getAction('editor.action.formatDocument')?.run()
      })
      
      // Enhanced click handling for line numbers
      editor.onMouseDown((e: any) => {
        if (e.target.type === monaco.current.editor.MouseTargetType.GUTTER_LINE_NUMBERS) {
          const lineNumber = e.target.position?.lineNumber
          if (lineNumber) {
            editor.setPosition({ lineNumber, column: 1 })
            editor.focus()
          }
        }
      })
      
      // Ensure cursor appears on any click in the editor
      editor.onMouseDown((e: any) => {
        if (e.target.type === monaco.current.editor.MouseTargetType.CONTENT_TEXT) {
          editor.focus()
          // Force cursor to be visible
          editor.updateOptions({
            cursorStyle: 'line',
            cursorWidth: 2,
            cursorBlinking: 'blink'
          })
        }
      })
      
      // Ensure cursor is visible when editor gains focus
      editor.onDidFocusEditorWidget(() => {
        editor.updateOptions({
          cursorStyle: 'line',
          cursorWidth: 3,
          cursorBlinking: 'blink'
        })
        
        // Ensure cursor position is visible
        const position = editor.getPosition()
        if (position) {
          editor.revealPosition(position)
        }
      })
      
      // Ensure cursor is visible on cursor position changes
      editor.onDidChangeCursorPosition(() => {
        const position = editor.getPosition()
        if (position) {
          editor.revealPosition(position)
        }
      })
    }
    
    // Improved layout and focus
    setTimeout(() => {
      editor.layout()
      if (!readonly) {
        editor.focus()
        // Ensure cursor is visible and positioned correctly
        const position = editor.getPosition()
        if (position) {
          editor.setPosition(position)
          editor.revealPositionInCenter(position)
        } else {
          // Set cursor to beginning if no position
          editor.setPosition({ lineNumber: 1, column: 1 })
        }
        
        // Force cursor to be visible
        editor.updateOptions({
          cursorStyle: 'line',
          cursorWidth: 2,
          cursorBlinking: 'blink'
        })
      }
    }, 100)
    
    console.log('✅ Enhanced Monaco editor mounted successfully')
  }, [readonly])

  // Enhanced code change handler with auto-save
  const handleEditorChange = useCallback((value: string | undefined) => {
    if (value !== undefined && value !== code) {
      setCode(value)
      setHasUnsavedChanges(true)
      onCodeChange?.(value)
      
      // Auto-save logic
      if (autoSave) {
        if (autoSaveTimeoutRef.current) {
          clearTimeout(autoSaveTimeoutRef.current)
        }
        
        autoSaveTimeoutRef.current = setTimeout(() => {
          handleAutoSave(value)
        }, autoSaveInterval)
      }
    }
  }, [code, onCodeChange, autoSave, autoSaveInterval])

  // Auto-save function
  const handleAutoSave = useCallback(async (codeToSave: string) => {
    if (onSave && hasUnsavedChanges) {
      try {
        const success = await onSave(codeToSave, fileName)
        if (success) {
          setHasUnsavedChanges(false)
          setLastSaved(new Date())
        }
      } catch (error) {
        console.error('Auto-save failed:', error)
      }
    }
  }, [onSave, hasUnsavedChanges, fileName])

  // Manual save function
  const handleSave = useCallback(async () => {
    if (!onSave || !hasUnsavedChanges) return
    
    setIsSaving(true)
    try {
      const success = await onSave(code, fileName)
      if (success) {
        setHasUnsavedChanges(false)
        setLastSaved(new Date())
      }
    } catch (error) {
      console.error('Save failed:', error)
    } finally {
      setIsSaving(false)
    }
  }, [onSave, code, fileName, hasUnsavedChanges])

  // Enhanced resize observer
  useEffect(() => {
    if (!containerRef.current || !editorReady) return

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (editorRef.current) {
          // Debounce layout calls for better performance
          requestAnimationFrame(() => {
            editorRef.current.layout({
              width: entry.contentRect.width,
              height: entry.contentRect.height
            })
          })
        }
      }
    })

    resizeObserver.observe(containerRef.current)

    return () => {
      resizeObserver.disconnect()
    }
  }, [editorReady])

  // File name change handler
  const handleFileNameChange = useCallback((newFileName: string) => {
    setFileName(newFileName)
    setHasUnsavedChanges(true)
  }, [])

  // Copy to clipboard
  const handleCopyCode = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(code)
    } catch (error) {
      console.error('Failed to copy code:', error)
    }
  }, [code])

  // Download file
  const handleDownload = useCallback(() => {
    const blob = new Blob([code], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = fileName
    a.click()
    URL.revokeObjectURL(url)
  }, [code, fileName])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current)
      }
    }
  }, [])
  
  // Ensure editor maintains focus and cursor visibility
  useEffect(() => {
    if (editorRef.current && editorReady && !readonly) {
      // Ensure editor has focus and cursor is visible
      editorRef.current.focus()
      editorRef.current.updateOptions({
        cursorStyle: 'line',
        cursorWidth: 3,
        cursorBlinking: 'blink'
      })
      
      // Ensure cursor position is visible
      const position = editorRef.current.getPosition()
      if (position) {
        editorRef.current.revealPosition(position)
      }
    }
  }, [editorReady, readonly])
  
  // Handle initialCode changes
  useEffect(() => {
    if (editorRef.current && editorReady && initialCode !== code) {
      setCode(initialCode)
      // Ensure cursor is visible after content change
      setTimeout(() => {
        if (editorRef.current) {
          editorRef.current.focus()
          editorRef.current.updateOptions({
            cursorStyle: 'line',
            cursorWidth: 3,
            cursorBlinking: 'blink'
          })
        }
      }, 100)
    }
  }, [initialCode, editorReady])

  const langConfig = LANGUAGE_CONFIG[language]

  return (
    <div className={`flex flex-col h-full bg-slate-900 rounded-lg overflow-hidden ${className}`}>
      {/* Enhanced Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-slate-800 border-b border-slate-700">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <span className="text-lg">{langConfig.icon}</span>
            <Badge variant="secondary" className={`${langConfig.color} text-white text-xs`}>
              {language.toUpperCase()}
            </Badge>
          </div>
          
          <div className="flex items-center space-x-2">
            <FileText className="h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={fileName}
              onChange={(e) => handleFileNameChange(e.target.value)}
              className="bg-transparent text-slate-300 text-sm border-none outline-none focus:text-white"
              disabled={readonly}
            />
            {hasUnsavedChanges && (
              <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {lastSaved && (
            <span className="text-xs text-slate-500">
              Saved {lastSaved.toLocaleTimeString()}
            </span>
          )}
          
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopyCode}
            className="text-slate-400 hover:text-white"
          >
            <Copy className="h-4 w-4" />
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDownload}
            className="text-slate-400 hover:text-white"
          >
            <Download className="h-4 w-4" />
          </Button>
          
          {onSave && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSave}
              disabled={!hasUnsavedChanges || isSaving}
              className="text-slate-400 hover:text-white"
            >
              {isSaving ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-400"></div>
              ) : (
                <Save className="h-4 w-4" />
              )}
            </Button>
          )}
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="text-slate-400 hover:text-white"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {/* Editor Container */}
      <div 
        ref={containerRef} 
        className={`flex-1 min-h-0 relative ${isFullscreen ? 'fixed inset-0 z-50 bg-slate-900' : ''}`}
        onClick={() => {
          if (editorRef.current && !readonly) {
            editorRef.current.focus()
            // Force cursor to be visible
            editorRef.current.updateOptions({
              cursorStyle: 'line',
              cursorWidth: 3,
              cursorBlinking: 'blink'
            })
          }
        }}
      >
        <MonacoEditor
          key={`${language}-${theme}`} // Force re-render when language or theme changes
          height="100%"
          width="100%"
          defaultLanguage={language}
          language={language}
          value={code}
          onChange={handleEditorChange}
          onMount={handleEditorDidMount}
          theme={theme}
          options={editorOptions}
        />
      </div>

      {/* Enhanced Footer */}
      <div className="px-4 py-2 bg-slate-800 border-t border-slate-700 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center space-x-4">
          <span>Lines: {code.split('\n').length}</span>
          <span>Characters: {code.length}</span>
          <span>Size: {new Blob([code]).size} bytes</span>
        </div>
        
        <div className="flex items-center space-x-4">
          {autoSave && (
            <div className="flex items-center space-x-1">
              <Zap className="h-3 w-3 text-green-400" />
              <span className="text-green-400">Auto-save ON</span>
            </div>
          )}
          <span>Theme: {theme === 'vs-dark' ? 'Dark' : 'Light'}</span>
          <span>UTF-8</span>
        </div>
      </div>
    </div>
  )
} 