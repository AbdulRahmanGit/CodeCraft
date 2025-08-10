import type { Metadata } from 'next'
// Remove Google Fonts import that's causing corporate network issues
import './globals.css'
import { Navigation } from '@/components/navigation'
import { ThemeProvider } from '@/components/theme-provider'

// Use system fonts instead of Google Fonts
const systemFonts = 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'

export const metadata: Metadata = {
  title: 'CodeCraft - Master QEA & Full Stack Development',
  description: 'Learn Quality Engineering & Automation and Full Stack Development with hands-on challenges, real-time collaboration, and personalized learning paths.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body style={{ fontFamily: systemFonts }}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <div className="min-h-screen bg-background">
            <Navigation />
            <main className="transition-all duration-300 ease-out">
              {children}
            </main>
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
} 