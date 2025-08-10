"use client"

import { useState, useRef, useEffect, useCallback, ReactNode } from 'react'
import { GripVertical, Maximize2, Minimize2, RotateCcw } from 'lucide-react'
import { Button } from './button'

interface ResizeHandleProps {
  onResize: (deltaX: number) => void
  direction: 'horizontal' | 'vertical'
  className?: string
}

function ResizeHandle({ onResize, direction, className = '' }: ResizeHandleProps) {
  const [isDragging, setIsDragging] = useState(false)
  const startPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 })

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    setIsDragging(true)
    startPosRef.current = { x: e.clientX, y: e.clientY }
    
    document.body.style.cursor = direction === 'horizontal' ? 'col-resize' : 'row-resize'
    document.body.style.userSelect = 'none'
  }, [direction])

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return
      
      const deltaX = e.clientX - startPosRef.current.x
      const deltaY = e.clientY - startPosRef.current.y
      
      onResize(direction === 'horizontal' ? deltaX : deltaY)
      startPosRef.current = { x: e.clientX, y: e.clientY }
    }

    const handleMouseUp = () => {
      setIsDragging(false)
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    }

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isDragging, onResize, direction])

  return (
    <div
      className={`
        ${direction === 'horizontal' 
          ? 'w-1 cursor-col-resize hover:w-2 hover:bg-blue-500' 
          : 'h-1 cursor-row-resize hover:h-2 hover:bg-blue-500'
        }
        bg-slate-600 transition-all duration-150 flex items-center justify-center group
        ${isDragging ? 'bg-blue-500' : ''}
        ${className}
      `}
      onMouseDown={handleMouseDown}
    >
      {direction === 'horizontal' && (
        <GripVertical className="h-4 w-4 text-slate-400 group-hover:text-white opacity-0 group-hover:opacity-100 transition-opacity" />
      )}
    </div>
  )
}

interface PanelProps {
  children: ReactNode
  title?: string
  minWidth?: number
  minHeight?: number
  maxWidth?: number
  maxHeight?: number
  defaultWidth?: number
  defaultHeight?: number
  collapsible?: boolean
  className?: string
  headerActions?: ReactNode
}

interface ResizablePanelsProps {
  orientation: 'horizontal' | 'vertical'
  panels: Array<{
    id: string
    content: ReactNode
    title?: string
    minSize?: number
    maxSize?: number
    defaultSize?: number
    collapsible?: boolean
    headerActions?: ReactNode
  }>
  className?: string
  onLayoutChange?: (layout: Array<{ id: string; size: number }>) => void
  persistLayout?: boolean
  layoutKey?: string
}

export default function ResizablePanels({
  orientation,
  panels,
  className = '',
  onLayoutChange,
  persistLayout = false,
  layoutKey = 'default'
}: ResizablePanelsProps) {
  
  // Initialize panel sizes
  const [panelSizes, setPanelSizes] = useState<number[]>(() => {
    if (persistLayout && layoutKey) {
      const saved = localStorage.getItem(`panel-layout-${layoutKey}`)
      if (saved) {
        try {
          const parsed = JSON.parse(saved)
          if (parsed.length === panels.length) {
            return parsed
          }
        } catch (error) {
          console.warn('Failed to parse saved layout:', error)
        }
      }
    }
    
    // Calculate default sizes
    const totalDefaultSize = panels.reduce((sum, panel) => sum + (panel.defaultSize || 50), 0)
    const scaleFactor = 100 / totalDefaultSize
    
    return panels.map(panel => (panel.defaultSize || 50) * scaleFactor)
  })
  
  const [collapsedPanels, setCollapsedPanels] = useState<Set<string>>(new Set())
  const containerRef = useRef<HTMLDivElement>(null)

  // Save layout when it changes
  useEffect(() => {
    if (persistLayout && layoutKey) {
      localStorage.setItem(`panel-layout-${layoutKey}`, JSON.stringify(panelSizes))
    }
    
    if (onLayoutChange) {
      const layout = panels.map((panel, index) => ({
        id: panel.id,
        size: panelSizes[index]
      }))
      onLayoutChange(layout)
    }
  }, [panelSizes, persistLayout, layoutKey, onLayoutChange, panels])

  const handleResize = useCallback((index: number, delta: number) => {
    if (!containerRef.current) return
    
    const container = containerRef.current
    const containerSize = orientation === 'horizontal' 
      ? container.offsetWidth 
      : container.offsetHeight
    
    const deltaPercent = (delta / containerSize) * 100
    
    setPanelSizes(current => {
      const newSizes = [...current]
      
      // Adjust current panel
      newSizes[index] = Math.max(
        panels[index].minSize || 10,
        Math.min(panels[index].maxSize || 90, newSizes[index] + deltaPercent)
      )
      
      // Adjust next panel
      if (index < newSizes.length - 1) {
        newSizes[index + 1] = Math.max(
          panels[index + 1].minSize || 10,
          Math.min(panels[index + 1].maxSize || 90, newSizes[index + 1] - deltaPercent)
        )
      }
      
      return newSizes
    })
  }, [orientation, panels])

  const togglePanelCollapse = useCallback((panelId: string) => {
    setCollapsedPanels(current => {
      const newSet = new Set(current)
      if (newSet.has(panelId)) {
        newSet.delete(panelId)
      } else {
        newSet.add(panelId)
      }
      return newSet
    })
  }, [])

  const resetLayout = useCallback(() => {
    const totalDefaultSize = panels.reduce((sum, panel) => sum + (panel.defaultSize || 50), 0)
    const scaleFactor = 100 / totalDefaultSize
    
    const defaultSizes = panels.map(panel => (panel.defaultSize || 50) * scaleFactor)
    setPanelSizes(defaultSizes)
    setCollapsedPanels(new Set())
  }, [panels])

  return (
    <div className={`flex ${orientation === 'horizontal' ? 'flex-row' : 'flex-col'} h-full ${className}`}>
      <div 
        ref={containerRef}
        className={`flex ${orientation === 'horizontal' ? 'flex-row' : 'flex-col'} flex-1`}
      >
        {panels.map((panel, index) => {
          const isCollapsed = collapsedPanels.has(panel.id)
          const panelSize = isCollapsed ? 0 : panelSizes[index]
          
          return (
            <div key={panel.id} className="flex">
              {/* Panel Content */}
              <div
                className={`
                  ${orientation === 'horizontal' ? 'h-full' : 'w-full'}
                  transition-all duration-300 ease-in-out overflow-hidden
                  ${isCollapsed ? 'opacity-0' : 'opacity-100'}
                `}
                style={{
                  [orientation === 'horizontal' ? 'width' : 'height']: `${panelSize}%`,
                  [orientation === 'horizontal' ? 'minWidth' : 'minHeight']: isCollapsed ? '0' : `${panel.minSize || 10}%`
                }}
              >
                <div className="h-full flex flex-col bg-slate-900 border border-slate-700 rounded-lg overflow-hidden">
                  {/* Panel Header */}
                  {(panel.title || panel.collapsible || panel.headerActions) && (
                    <div className="flex items-center justify-between px-3 py-2 bg-slate-800 border-b border-slate-700">
                      <div className="flex items-center space-x-2">
                        {panel.title && (
                          <h3 className="text-sm font-medium text-slate-300">{panel.title}</h3>
                        )}
                      </div>
                      
                      <div className="flex items-center space-x-1">
                        {panel.headerActions}
                        
                        {panel.collapsible && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => togglePanelCollapse(panel.id)}
                            className="text-slate-400 hover:text-white"
                          >
                            {isCollapsed ? <Maximize2 className="h-3 w-3" /> : <Minimize2 className="h-3 w-3" />}
                          </Button>
                        )}
                      </div>
                    </div>
                  )}
                  
                  {/* Panel Body */}
                  <div className="flex-1 overflow-hidden">
                    {panel.content}
                  </div>
                </div>
              </div>
              
              {/* Resize Handle */}
              {index < panels.length - 1 && !isCollapsed && (
                <ResizeHandle
                  direction={orientation}
                  onResize={(delta) => handleResize(index, delta)}
                  className="flex-shrink-0"
                />
              )}
            </div>
          )
        })}
      </div>
      
      {/* Layout Controls */}
      <div className="absolute top-2 right-2 z-10">
        <Button
          variant="ghost"
          size="sm"
          onClick={resetLayout}
          className="text-slate-400 hover:text-white bg-slate-800/80 backdrop-blur-sm"
          title="Reset Layout"
        >
          <RotateCcw className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}

// Export individual components
export { ResizeHandle }

// Layout presets
export const LAYOUT_PRESETS = {
  CODE_EDITOR: {
    horizontal: [
      {
        id: 'editor',
        defaultSize: 60,
        minSize: 30,
        title: 'Code Editor'
      },
      {
        id: 'output',
        defaultSize: 40,
        minSize: 20,
        title: 'Output'
      }
    ]
  },
  THREE_PANEL: {
    horizontal: [
      {
        id: 'explorer',
        defaultSize: 20,
        minSize: 15,
        maxSize: 40,
        title: 'Explorer',
        collapsible: true
      },
      {
        id: 'editor',
        defaultSize: 60,
        minSize: 30,
        title: 'Editor'
      },
      {
        id: 'output',
        defaultSize: 20,
        minSize: 15,
        maxSize: 40,
        title: 'Output',
        collapsible: true
      }
    ]
  },
  VERTICAL_SPLIT: {
    vertical: [
      {
        id: 'top',
        defaultSize: 70,
        minSize: 30,
        title: 'Code Editor'
      },
      {
        id: 'bottom',
        defaultSize: 30,
        minSize: 20,
        title: 'Terminal'
      }
    ]
  }
} 