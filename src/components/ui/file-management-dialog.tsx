"use client"

import { useState, useRef, useEffect } from 'react'
import { Button } from './button'
import { Badge } from './badge'
import { 
  Save, 
  FileText, 
  Folder, 
  X, 
  Check, 
  AlertCircle,
  Upload,
  Download,
  Copy,
  Trash2,
  Edit3
} from 'lucide-react'

interface FileMetadata {
  id: string
  name: string
  language: string
  size: number
  lastModified: Date
  content: string
  extension: string
}

interface FileManagementDialogProps {
  isOpen: boolean
  onClose: () => void
  onSave: (filename: string, content: string) => Promise<boolean>
  onLoad?: (file: FileMetadata) => void
  currentFile?: FileMetadata
  files?: FileMetadata[]
  mode: 'save' | 'load' | 'saveAs'
  title?: string
}

// Language extensions mapping
const LANGUAGE_EXTENSIONS = {
  python: '.py',
  javascript: '.js',
  typescript: '.ts',
  java: '.java',
  cpp: '.cpp',
  csharp: '.cs',
  go: '.go',
  rust: '.rs',
  html: '.html',
  css: '.css',
  json: '.json',
  xml: '.xml',
  yaml: '.yml',
  markdown: '.md'
} as const

// Smart filename generator
function generateSmartFilename(content: string, language: string): string {
  const ext = LANGUAGE_EXTENSIONS[language as keyof typeof LANGUAGE_EXTENSIONS] || '.txt'
  
  // Try to extract class name, function name, or meaningful identifier
  const patterns = {
    python: [
      /class\s+(\w+)/i,
      /def\s+(\w+)/i,
      /#\s*(.+)/
    ],
    javascript: [
      /class\s+(\w+)/i,
      /function\s+(\w+)/i,
      /const\s+(\w+)/i,
      /\/\/\s*(.+)/
    ],
    typescript: [
      /class\s+(\w+)/i,
      /interface\s+(\w+)/i,
      /function\s+(\w+)/i,
      /const\s+(\w+)/i
    ],
    java: [
      /public\s+class\s+(\w+)/i,
      /class\s+(\w+)/i
    ],
    cpp: [
      /class\s+(\w+)/i,
      /int\s+main/i ? 'main' : null,
      /#include.*<(.+)>/i
    ],
    csharp: [
      /class\s+(\w+)/i,
      /namespace\s+(\w+)/i
    ]
  }
  
  const langPatterns = patterns[language as keyof typeof patterns] || []
  
  for (const pattern of langPatterns) {
    if (typeof pattern === 'string') {
      return pattern + ext
    }
    
    const match = content.match(pattern)
    if (match && match[1]) {
      return match[1].trim().replace(/[^a-zA-Z0-9_-]/g, '_') + ext
    }
  }
  
  // Fallback to timestamp-based name
  const timestamp = new Date().toISOString().slice(0, 19).replace(/[:-]/g, '')
  return `untitled_${timestamp}${ext}`
}

export default function FileManagementDialog({
  isOpen,
  onClose,
  onSave,
  onLoad,
  currentFile,
  files = [],
  mode,
  title
}: FileManagementDialogProps) {
  
  const [filename, setFilename] = useState('')
  const [selectedFile, setSelectedFile] = useState<FileMetadata | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  // Initialize filename when dialog opens
  useEffect(() => {
    if (isOpen && mode === 'save' && currentFile) {
      if (currentFile.name === 'untitled' || !currentFile.name) {
        const smartName = generateSmartFilename(currentFile.content, currentFile.language)
        setFilename(smartName)
      } else {
        setFilename(currentFile.name)
      }
    }
  }, [isOpen, mode, currentFile])

  // Filter files based on search
  const filteredFiles = files.filter(file =>
    file.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    file.language.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleSave = async () => {
    if (!filename.trim()) {
      setError('Please enter a filename')
      return
    }

    if (!currentFile?.content) {
      setError('No content to save')
      return
    }

    setIsSaving(true)
    setError(null)

    try {
      const success = await onSave(filename.trim(), currentFile.content)
      if (success) {
        onClose()
        setFilename('')
        setError(null)
      } else {
        setError('Failed to save file')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save file')
    } finally {
      setIsSaving(false)
    }
  }

  const handleLoad = () => {
    if (selectedFile && onLoad) {
      onLoad(selectedFile)
      onClose()
      setSelectedFile(null)
    }
  }

  const handleFileSelect = (file: FileMetadata) => {
    setSelectedFile(file)
    if (mode === 'load') {
      setFilename(file.name)
    }
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      const content = e.target?.result as string
      const extension = file.name.split('.').pop()?.toLowerCase() || ''
      
      // Map file extension to language
      const extensionToLanguage: Record<string, string> = {
        py: 'python',
        js: 'javascript',
        ts: 'typescript',
        java: 'java',
        cpp: 'cpp',
        cs: 'csharp',
        go: 'go',
        rs: 'rust',
        html: 'html',
        css: 'css',
        json: 'json'
      }
      
      const language = extensionToLanguage[extension] || 'text'
      
      const fileMetadata: FileMetadata = {
        id: Date.now().toString(),
        name: file.name,
        language,
        size: content.length,
        lastModified: new Date(file.lastModified),
        content,
        extension: '.' + extension
      }
      
      if (onLoad) {
        onLoad(fileMetadata)
        onClose()
      }
    }
    reader.readAsText(file)
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  const formatDate = (date: Date): string => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700">
          <div className="flex items-center space-x-3">
            <FileText className="h-5 w-5 text-blue-400" />
            <h2 className="text-lg font-semibold text-white">
              {title || (mode === 'save' ? 'Save File' : mode === 'load' ? 'Load File' : 'Save As')}
            </h2>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Filename Input (Save modes) */}
          {(mode === 'save' || mode === 'saveAs') && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">
                Filename
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={filename}
                  onChange={(e) => setFilename(e.target.value)}
                  placeholder="Enter filename..."
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                  autoFocus
                />
                {currentFile?.language && (
                  <Badge className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-blue-600">
                    {currentFile.language.toUpperCase()}
                  </Badge>
                )}
              </div>
              {filename && (
                <p className="text-xs text-slate-400">
                  Auto-detected extension based on language
                </p>
              )}
            </div>
          )}

          {/* File Upload (Load mode) */}
          {mode === 'load' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-slate-300">Upload File</h3>
                <div className="flex space-x-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".py,.js,.ts,.java,.cpp,.cs,.go,.rs,.html,.css,.json,.txt"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-slate-300 border-slate-600"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Upload
                  </Button>
                </div>
              </div>

              {/* Search */}
              <div className="relative">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search files..."
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* File List */}
              <div className="max-h-64 overflow-y-auto space-y-1">
                {filteredFiles.length === 0 ? (
                  <div className="text-center py-8 text-slate-400">
                    <Folder className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>No files found</p>
                    <p className="text-xs mt-1">Upload a file to get started</p>
                  </div>
                ) : (
                  filteredFiles.map((file) => (
                    <button
                      key={file.id}
                      onClick={() => handleFileSelect(file)}
                      className={`w-full flex items-center justify-between p-3 rounded-md transition-colors ${
                        selectedFile?.id === file.id
                          ? 'bg-blue-600/20 border border-blue-500'
                          : 'bg-slate-800 hover:bg-slate-700 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <FileText className="h-4 w-4 text-slate-400" />
                        <div className="text-left">
                          <p className="text-sm font-medium text-white">{file.name}</p>
                          <p className="text-xs text-slate-400">
                            {file.language} • {formatFileSize(file.size)} • {formatDate(file.lastModified)}
                          </p>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {file.language.toUpperCase()}
                      </Badge>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="flex items-center space-x-2 p-3 bg-red-500/10 border border-red-500/20 rounded-md">
              <AlertCircle className="h-4 w-4 text-red-400" />
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          {/* Current File Info */}
          {currentFile && (mode === 'save' || mode === 'saveAs') && (
            <div className="bg-slate-800/50 p-3 rounded-md">
              <p className="text-xs text-slate-400 mb-1">Current File</p>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-white">{currentFile.name}</p>
                  <p className="text-xs text-slate-400">
                    {currentFile.language} • {formatFileSize(currentFile.size)} • {currentFile.content.split('\n').length} lines
                  </p>
                </div>
                <Badge variant="outline">
                  {currentFile.language.toUpperCase()}
                </Badge>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-3 px-6 py-4 border-t border-slate-700">
          <Button
            variant="outline"
            onClick={onClose}
            className="text-slate-300 border-slate-600"
          >
            Cancel
          </Button>
          
          {mode === 'load' ? (
            <Button
              onClick={handleLoad}
              disabled={!selectedFile}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Upload className="h-4 w-4 mr-2" />
              Load File
            </Button>
          ) : (
            <Button
              onClick={handleSave}
              disabled={!filename.trim() || isSaving}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              {isSaving ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              {isSaving ? 'Saving...' : 'Save File'}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

// Export utility functions
export { generateSmartFilename, LANGUAGE_EXTENSIONS }
export type { FileMetadata } 