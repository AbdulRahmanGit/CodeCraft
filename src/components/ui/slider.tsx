"use client"

import * as React from 'react'

interface SliderProps {
  value: number
  onValueChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  className?: string
}

export function Slider({
  value,
  onValueChange,
  min = 1,
  max = 10,
  step = 0.5,
  disabled = false,
  className = ''
}: SliderProps) {
  const percent = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100))

  return (
    <div className={`w-full ${className}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-gray-300 text-sm">{min}</span>
        <span className="text-gray-300 text-sm">{max}</span>
      </div>
      <div className="relative h-2 w-full">
        <div className="absolute inset-0 rounded-full bg-gray-700" />
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-blue-500"
          style={{ width: `${percent}%` }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onValueChange(parseFloat(e.target.value))}
          disabled={disabled}
          className="absolute inset-0 w-full h-2 opacity-0 cursor-pointer"
          aria-label="Rating slider"
        />
        <div
          className={`absolute -top-2 h-6 w-6 rounded-full border-2 border-white bg-blue-500 shadow transition-transform`}
          style={{ left: `calc(${percent}% - 12px)` }}
          aria-hidden
        />
      </div>
    </div>
  )
} 