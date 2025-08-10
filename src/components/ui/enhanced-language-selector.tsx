"use client"

import { useState, useRef, useEffect } from 'react'
import { Button } from './button'
import { Badge } from './badge'
import { ChevronDown, Search, Check } from 'lucide-react'

// Core languages with enhanced metadata
const LANGUAGES = [
  {
    id: 'python',
    name: 'Python',
    icon: '🐍',
    color: 'bg-yellow-500',
    description: 'General-purpose programming',
    popular: true,
    judge0Id: 71
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    icon: '🟨',
    color: 'bg-yellow-400',
    description: 'Web development & Node.js',
    popular: true,
    judge0Id: 63
  },
  {
    id: 'java',
    name: 'Java',
    icon: '☕',
    color: 'bg-orange-600',
    description: 'Enterprise applications',
    popular: true,
    judge0Id: 62
  },
  {
    id: 'cpp',
    name: 'C++',
    icon: '⚡',
    color: 'bg-blue-600',
    description: 'System programming',
    popular: false,
    judge0Id: 54
  }
]

interface EnhancedLanguageSelectorProps {
  currentLanguage: string
  onLanguageChange: (language: string) => void
  className?: string
  compact?: boolean
}

export default function EnhancedLanguageSelector({
  currentLanguage,
  onLanguageChange,
  className = '',
  compact = false
}: EnhancedLanguageSelectorProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const dropdownRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
        setSearchTerm('')
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Focus search when dropdown opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      setTimeout(() => searchInputRef.current?.focus(), 100)
    }
  }, [isOpen])

  // Filter languages based on search
  const filteredLanguages = LANGUAGES.filter(lang =>
    lang.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    lang.description.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Sort languages: popular first, then alphabetical
  const sortedLanguages = filteredLanguages.sort((a, b) => {
    if (a.popular && !b.popular) return -1
    if (!a.popular && b.popular) return 1
    return a.name.localeCompare(b.name)
  })

  const currentLang = LANGUAGES.find(lang => lang.id === currentLanguage)

  const handleLanguageSelect = (language: string) => {
    onLanguageChange(language)
    setIsOpen(false)
    setSearchTerm('')
  }

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') {
      setIsOpen(false)
      setSearchTerm('')
    } else if (event.key === 'Enter' && filteredLanguages.length === 1) {
      handleLanguageSelect(filteredLanguages[0].id)
    }
  }

  if (compact) {
    return (
      <div className={`relative ${className}`} ref={dropdownRef}>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center space-x-2 bg-slate-800 border-slate-600 text-slate-300 hover:bg-slate-700"
        >
          <span className="text-sm">{currentLang?.icon}</span>
          <span className="text-xs font-medium">{currentLang?.name}</span>
          <ChevronDown className="h-3 w-3" />
        </Button>

        {isOpen && (
          <div className="absolute top-full left-0 mt-1 w-64 bg-slate-800 border border-slate-600 rounded-lg shadow-xl z-50 max-h-80 overflow-hidden">
            <div className="p-3 border-b border-slate-600">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Search languages..."
                  className="w-full pl-10 pr-4 py-2 bg-slate-700 border border-slate-600 rounded-md text-sm text-slate-300 placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="max-h-60 overflow-y-auto">
              {sortedLanguages.map((lang) => (
                <button
                  key={lang.id}
                  onClick={() => handleLanguageSelect(lang.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 hover:bg-slate-700 transition-colors ${
                    currentLanguage === lang.id ? 'bg-slate-700' : ''
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-lg">{lang.icon}</span>
                    <div className="flex flex-col items-start">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium text-slate-200">{lang.name}</span>
                        {lang.popular && (
                          <Badge variant="secondary" className="text-xs bg-blue-600 text-white">
                            Popular
                          </Badge>
                        )}
                      </div>
                      <span className="text-xs text-slate-400">{lang.description}</span>
                    </div>
                  </div>
                  {currentLanguage === lang.id && (
                    <Check className="h-4 w-4 text-blue-400" />
                  )}
                </button>
              ))}
            </div>

            {filteredLanguages.length === 0 && (
              <div className="p-4 text-center text-slate-400 text-sm">
                No languages found matching "{searchTerm}"
              </div>
            )}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <Button
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full min-w-48 bg-slate-800 border-slate-600 text-slate-300 hover:bg-slate-700"
      >
        <div className="flex items-center space-x-3">
          <span className="text-xl">{currentLang?.icon}</span>
          <div className="flex flex-col items-start">
            <span className="font-medium">{currentLang?.name}</span>
            <span className="text-xs text-slate-400">{currentLang?.description}</span>
          </div>
        </div>
        <ChevronDown className="h-4 w-4 ml-2" />
      </Button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-full min-w-80 bg-slate-800 border border-slate-600 rounded-lg shadow-xl z-50 max-h-96 overflow-hidden">
          {/* Search Header */}
          <div className="p-4 border-b border-slate-600">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Search languages..."
                className="w-full pl-10 pr-4 py-2 bg-slate-700 border border-slate-600 rounded-md text-sm text-slate-300 placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
            
            {searchTerm && (
              <div className="mt-2 text-xs text-slate-400">
                {filteredLanguages.length} language{filteredLanguages.length !== 1 ? 's' : ''} found
              </div>
            )}
          </div>

          {/* Popular Languages Section */}
          {!searchTerm && (
            <div className="p-2">
              <div className="px-2 py-1 text-xs font-medium text-slate-400 uppercase tracking-wide">
                Popular
              </div>
              {LANGUAGES.filter(lang => lang.popular).map((lang) => (
                <LanguageOption
                  key={lang.id}
                  language={lang}
                  isSelected={currentLanguage === lang.id}
                  onSelect={handleLanguageSelect}
                />
              ))}
            </div>
          )}

          {/* All Languages Section */}
          <div className="max-h-60 overflow-y-auto">
            {!searchTerm && (
              <div className="px-4 py-1 text-xs font-medium text-slate-400 uppercase tracking-wide border-t border-slate-600">
                All Languages
              </div>
            )}
            
            {sortedLanguages.map((lang) => (
              <LanguageOption
                key={lang.id}
                language={lang}
                isSelected={currentLanguage === lang.id}
                onSelect={handleLanguageSelect}
                showDescription={!!searchTerm}
              />
            ))}
          </div>

          {filteredLanguages.length === 0 && (
            <div className="p-6 text-center text-slate-400">
              <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No languages found matching "{searchTerm}"</p>
              <p className="text-xs mt-1">Try searching for "python", "javascript", or "java"</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// Individual language option component
function LanguageOption({
  language,
  isSelected,
  onSelect,
  showDescription = true
}: {
  language: typeof LANGUAGES[0]
  isSelected: boolean
  onSelect: (id: string) => void
  showDescription?: boolean
}) {
  return (
    <button
      onClick={() => onSelect(language.id)}
      className={`w-full flex items-center justify-between px-4 py-3 hover:bg-slate-700 transition-colors ${
        isSelected ? 'bg-slate-700 border-r-2 border-blue-400' : ''
      }`}
    >
      <div className="flex items-center space-x-3">
        <span className="text-xl">{language.icon}</span>
        <div className="flex flex-col items-start">
          <div className="flex items-center space-x-2">
            <span className="font-medium text-slate-200">{language.name}</span>
            {language.popular && (
              <Badge variant="secondary" className="text-xs bg-blue-600 text-white">
                Popular
              </Badge>
            )}
          </div>
          {showDescription && (
            <span className="text-xs text-slate-400">{language.description}</span>
          )}
        </div>
      </div>
      
      <div className="flex items-center space-x-2">
        <Badge variant="outline" className="text-xs text-slate-400 border-slate-600">
          ID: {language.judge0Id}
        </Badge>
        {isSelected && (
          <Check className="h-4 w-4 text-blue-400" />
        )}
      </div>
    </button>
  )
} 