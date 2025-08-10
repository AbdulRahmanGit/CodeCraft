"use client"

import { useEffect, ReactNode } from 'react'
import { Button } from './button'
import { Card, CardContent, CardHeader, CardTitle } from './card'
import { X, Command } from 'lucide-react'

interface Shortcut {
  key: string
  description: string
  action: () => void
  modifier?: 'ctrl' | 'cmd' | 'shift' | 'alt'
}

interface KeyboardShortcutsProps {
  shortcuts: Shortcut[]
  children: ReactNode
  showShortcuts?: boolean
  onToggleShortcuts?: () => void
}

export function KeyboardShortcuts({
  shortcuts,
  children,
  showShortcuts = false,
  onToggleShortcuts
}: KeyboardShortcutsProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in input fields
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return
      }

      const shortcut = shortcuts.find(s => {
        const keyMatch = s.key.toLowerCase() === e.key.toLowerCase()
        const modifierMatch = !s.modifier || 
          (s.modifier === 'ctrl' && e.ctrlKey) ||
          (s.modifier === 'cmd' && e.metaKey) ||
          (s.modifier === 'shift' && e.shiftKey) ||
          (s.modifier === 'alt' && e.altKey)
        
        return keyMatch && modifierMatch
      })

      if (shortcut) {
        e.preventDefault()
        shortcut.action()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [shortcuts])

  const getModifierIcon = (modifier?: string) => {
    switch (modifier) {
      case 'ctrl':
        return <span className="text-xs font-mono bg-gray-200 dark:bg-gray-700 px-1 py-0.5 rounded">Ctrl</span>
      case 'cmd':
        return <Command className="h-3 w-3" />
      default:
        return null
    }
  }

  const getModifierText = (modifier?: string) => {
    switch (modifier) {
      case 'ctrl':
        return 'Ctrl'
      case 'cmd':
        return '⌘'
      case 'shift':
        return 'Shift'
      case 'alt':
        return 'Alt'
      default:
        return ''
    }
  }

  return (
    <div className="relative">
      {children}
      
      {showShortcuts && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-96 max-h-96 overflow-auto">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Keyboard Shortcuts</CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={onToggleShortcuts}
              >
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-2">
              {shortcuts.map((shortcut, index) => (
                <div key={index} className="flex items-center justify-between py-1">
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {shortcut.description}
                  </span>
                  <div className="flex items-center space-x-1">
                    {shortcut.modifier && (
                      <>
                        {getModifierIcon(shortcut.modifier)}
                        <span className="text-xs font-mono">
                          {getModifierText(shortcut.modifier)}
                        </span>
                        <span className="text-xs">+</span>
                      </>
                    )}
                    <span className="text-xs font-mono bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                      {shortcut.key.toUpperCase()}
                    </span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
} 