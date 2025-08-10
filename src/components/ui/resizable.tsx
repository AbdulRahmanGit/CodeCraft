"use client"

import { useState, useRef, useEffect, ReactNode } from 'react'

interface ResizableProps {
  children: ReactNode
  minWidth?: number
  maxWidth?: number
  defaultWidth?: number
  onResize?: (width: number) => void
  className?: string
}

export function Resizable({
  children,
  minWidth = 200,
  maxWidth = 800,
  defaultWidth = 400,
  onResize,
  className = ""
}: ResizableProps) {
  const [width, setWidth] = useState(defaultWidth)
  const [isResizing, setIsResizing] = useState(false)
  const resizerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return

      const newWidth = e.clientX
      const clampedWidth = Math.max(minWidth, Math.min(maxWidth, newWidth))
      
      setWidth(clampedWidth)
      onResize?.(clampedWidth)
    }

    const handleMouseUp = () => {
      setIsResizing(false)
    }

    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isResizing, minWidth, maxWidth, onResize])

  const handleMouseDown = () => {
    setIsResizing(true)
  }

  return (
    <div 
      className={`relative ${className}`}
      style={{ width: `${width}px` }}
    >
      {children}
      <div
        ref={resizerRef}
        className="absolute top-0 right-0 w-1 h-full cursor-col-resize bg-gray-200 dark:bg-gray-700 hover:bg-blue-500 transition-colors"
        onMouseDown={handleMouseDown}
      />
    </div>
  )
} 