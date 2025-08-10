"use client"

import { useState } from 'react'
import { Button } from './button'
import { Card, CardContent, CardHeader, CardTitle } from './card'
import { Badge } from './badge'
import { Input } from './input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs'
import { 
  Search, 
  Code, 
  Copy, 
  Star, 
  StarOff,
  Filter,
  BookOpen,
  Zap,
  Database,
  Globe,
  Cpu,
  Palette
} from 'lucide-react'

interface CodeSnippet {
  id: string
  title: string
  description: string
  language: string
  code: string
  tags: string[]
  category: string
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  isFavorite?: boolean
}

interface CodeSnippetsProps {
  snippets: CodeSnippet[]
  onSnippetSelect: (snippet: CodeSnippet) => void
  onToggleFavorite?: (snippetId: string) => void
  favorites?: string[]
}

const SNIPPET_CATEGORIES = [
  { id: 'algorithms', name: 'Algorithms', icon: Cpu },
  { id: 'data-structures', name: 'Data Structures', icon: Database },
  { id: 'web-development', name: 'Web Development', icon: Globe },
  { id: 'utilities', name: 'Utilities', icon: Zap },
  { id: 'templates', name: 'Templates', icon: BookOpen },
  { id: 'styling', name: 'Styling', icon: Palette }
]

const DIFFICULTY_COLORS = {
  beginner: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300',
  intermediate: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300',
  advanced: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300'
}

export function CodeSnippets({
  snippets,
  onSnippetSelect,
  onToggleFavorite,
  favorites = []
}: CodeSnippetsProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedDifficulty, setSelectedDifficulty] = useState('all')
  const [selectedLanguage, setSelectedLanguage] = useState('all')
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false)

  const filteredSnippets = snippets.filter(snippet => {
    const matchesSearch = snippet.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         snippet.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         snippet.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    
    const matchesCategory = selectedCategory === 'all' || snippet.category === selectedCategory
    const matchesDifficulty = selectedDifficulty === 'all' || snippet.difficulty === selectedDifficulty
    const matchesLanguage = selectedLanguage === 'all' || snippet.language === selectedLanguage
    const matchesFavorites = !showFavoritesOnly || favorites.includes(snippet.id)
    
    return matchesSearch && matchesCategory && matchesDifficulty && matchesLanguage && matchesFavorites
  })

  const languages = Array.from(new Set(snippets.map(s => s.language)))
  const categories = Array.from(new Set(snippets.map(s => s.category)))

  const copyToClipboard = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code)
      // You could add a toast notification here
    } catch (err) {
      console.error('Failed to copy code:', err)
    }
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Code Snippets</h2>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
            className={showFavoritesOnly ? 'bg-yellow-50 border-yellow-200' : ''}
          >
            <Star className="h-4 w-4 mr-2" />
            Favorites
          </Button>
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search snippets..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-1 text-sm border rounded-md bg-white dark:bg-gray-800"
          >
            <option value="all">All Categories</option>
            {categories.map(category => (
              <option key={category} value={category}>
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </option>
            ))}
          </select>

          <select
            value={selectedDifficulty}
            onChange={(e) => setSelectedDifficulty(e.target.value)}
            className="px-3 py-1 text-sm border rounded-md bg-white dark:bg-gray-800"
          >
            <option value="all">All Difficulties</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>

          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            className="px-3 py-1 text-sm border rounded-md bg-white dark:bg-gray-800"
          >
            <option value="all">All Languages</option>
            {languages.map(language => (
              <option key={language} value={language}>
                {language.charAt(0).toUpperCase() + language.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Snippets List */}
      <div className="flex-1 overflow-auto p-4">
        {filteredSnippets.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <BookOpen className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>No snippets found</p>
            <p className="text-sm">Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredSnippets.map((snippet) => (
              <Card 
                key={snippet.id} 
                className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                onClick={() => onSnippetSelect(snippet)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h3 className="font-medium">{snippet.title}</h3>
                        <Badge variant="secondary" className="text-xs">
                          {snippet.language}
                        </Badge>
                        <Badge 
                          variant="outline" 
                          className={`text-xs ${DIFFICULTY_COLORS[snippet.difficulty]}`}
                        >
                          {snippet.difficulty}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        {snippet.description}
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {snippet.tags.slice(0, 3).map((tag) => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                        {snippet.tags.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{snippet.tags.length - 3} more
                          </Badge>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-1 ml-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          copyToClipboard(snippet.code)
                        }}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      
                      {onToggleFavorite && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation()
                            onToggleFavorite(snippet.id)
                          }}
                        >
                          {favorites.includes(snippet.id) ? (
                            <Star className="h-4 w-4 text-yellow-500 fill-current" />
                          ) : (
                            <StarOff className="h-4 w-4" />
                          )}
                        </Button>
                      )}
                    </div>
                  </div>
                  
                  <div className="bg-gray-100 dark:bg-gray-900 p-2 rounded text-xs font-mono overflow-hidden">
                    <div className="text-gray-500 mb-1">Preview:</div>
                    <div className="text-gray-700 dark:text-gray-300 truncate">
                      {snippet.code.split('\n')[0]}
                      {snippet.code.split('\n').length > 1 && '...'}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
} 