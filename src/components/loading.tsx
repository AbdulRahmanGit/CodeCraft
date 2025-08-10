import { Loader2, Sparkles } from 'lucide-react'

interface LoadingProps {
  message?: string
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'sparkle' | 'minimal'
}

export function Loading({ 
  message = 'Loading...', 
  size = 'md', 
  variant = 'default' 
}: LoadingProps) {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12'
  }

  const containerClasses = {
    sm: 'space-y-2',
    md: 'space-y-4',
    lg: 'space-y-6'
  }

  if (variant === 'sparkle') {
    return (
      <div className={`flex flex-col items-center justify-center ${containerClasses[size]}`}>
        <div className="relative">
          <Sparkles className={`${sizeClasses[size]} text-blue-600 animate-pulse`} />
          <Loader2 className={`${sizeClasses[size]} text-blue-600 animate-spin absolute top-0 left-0`} />
        </div>
        <p className="text-gray-600 dark:text-gray-400 text-center">{message}</p>
      </div>
    )
  }

  if (variant === 'minimal') {
    return (
      <div className="flex items-center justify-center">
        <Loader2 className={`${sizeClasses[size]} text-blue-600 animate-spin`} />
      </div>
    )
  }

  return (
    <div className={`flex flex-col items-center justify-center ${containerClasses[size]}`}>
      <div className="relative">
        <div className={`${sizeClasses[size]} border-4 border-gray-200 dark:border-gray-700 rounded-full`} />
        <div className={`${sizeClasses[size]} border-4 border-blue-600 border-t-transparent rounded-full animate-spin absolute top-0 left-0`} />
      </div>
      <p className="text-gray-600 dark:text-gray-400 text-center">{message}</p>
    </div>
  )
}

export function PageLoading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
      <Loading 
        message="Loading CodeCraft..." 
        size="lg" 
        variant="sparkle" 
      />
    </div>
  )
}

export function SectionLoading() {
  return (
    <div className="flex items-center justify-center py-12">
      <Loading 
        message="Loading content..." 
        size="md" 
        variant="default" 
      />
    </div>
  )
} 