"use client"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { 
  ChevronDown, 
  Code, 
  FileCode, 
  Zap,
  Cpu,
  Database,
  Globe,
  Shield,
  Layers,
  BarChart3,
  Search
} from 'lucide-react'

interface LanguageOption {
  value: string
  label: string
  description: string
  version: string
  icon: string
  color: string
}

interface LanguageSelectorProps {
  currentLanguage: string
  onLanguageChange: (language: string) => void
  className?: string
}

const languageOptions = [
  { value: 'python', label: 'Python', description: 'High-level programming language with dynamic typing', version: 'Python 3.8', icon: '🐍', color: 'bg-yellow-500' },
  { value: 'javascript', label: 'JavaScript', description: 'JavaScript runtime for server-side development', version: 'Node.js', icon: '🟨', color: 'bg-yellow-400' },
  { value: 'java', label: 'Java', description: 'Object-oriented programming language', version: 'Java 13', icon: '☕', color: 'bg-orange-600' },
  { value: 'cpp', label: 'C++', description: 'High-performance systems programming', version: 'C++17', icon: '⚡', color: 'bg-blue-600' }
]

export function LanguageSelector({ currentLanguage, onLanguageChange, className }: LanguageSelectorProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  
  const currentLanguageInfo = languageOptions.find(lang => lang.value === currentLanguage)

  // Filter languages based on search query
  const filteredLanguages = languageOptions.filter(language =>
    language.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
    language.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    language.value.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className={`relative ${className}`}>
      <Button
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 hover:bg-slate-100 dark:hover:bg-slate-800"
      >
        <div className={`w-6 h-6 rounded-md ${currentLanguageInfo?.color} flex items-center justify-center text-white text-sm`}>
          {currentLanguageInfo?.icon}
        </div>
        <span className="font-medium">{currentLanguageInfo?.label}</span>
        <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </Button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-80 z-50">
          <Card className="shadow-xl border-slate-200 dark:border-slate-700">
            <CardContent className="p-4">
              <div className="space-y-3">
                <h3 className="font-semibold text-slate-900 dark:text-white">
                  Select Programming Language
                </h3>
                
                {/* Search Input */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input
                    type="text"
                    placeholder="Search languages..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 pr-3 py-2 text-sm"
                  />
                </div>
                
                <div className="max-h-64 overflow-y-auto pr-2 space-y-2 scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-600 scrollbar-track-transparent">
                  {filteredLanguages.length > 0 ? (
                    filteredLanguages.map((language) => (
                      <button
                        key={language.value}
                        onClick={() => {
                          onLanguageChange(language.value)
                          setIsOpen(false)
                          setSearchQuery('')
                        }}
                        className={`w-full p-3 rounded-lg border transition-all duration-200 text-left hover:shadow-md ${
                          currentLanguage === language.value
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                            : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className={`w-8 h-8 rounded-md ${language.color} flex items-center justify-center text-white flex-shrink-0`}>
                            {language.icon}
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-2">
                              <span className="font-medium text-slate-900 dark:text-white truncate">
                                {language.label}
                              </span>
                              <Badge variant="secondary" className="text-xs flex-shrink-0">
                                {language.version}
                              </Badge>
                            </div>
                            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                              {language.description}
                            </p>
                          </div>
                          
                          {currentLanguage === language.value && (
                            <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />
                          )}
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                      <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No languages found matching "{searchQuery}"</p>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => {
            setIsOpen(false)
            setSearchQuery('')
          }}
        />
      )}
    </div>
  )
} 