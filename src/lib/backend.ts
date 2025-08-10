// Backend API configuration
const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000'

export interface CodeExecutionRequest {
  code: string
  language: string
  test_cases?: Array<{ input: string; expected: string }>
  time_limit?: number
}

export interface CodeExecutionResponse {
  execution_id: string
  status: string
  output?: string
  error?: string
  execution_time?: number
  memory_used?: number
  executor?: string
  test_results?: Array<{
    test_case: number
    status: string
    output: string
    expected: string
  }>
}

// Backend API client
class BackendAPI {
  private baseURL: string

  constructor(baseURL: string = BACKEND_URL) {
    this.baseURL = baseURL
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`
    
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Unknown error' }))
      throw new Error(error.message || `HTTP ${response.status}`)
    }

    return response.json()
  }

  // Health check
  async healthCheck() {
    return this.request<{
      status: string
      services: Record<string, string>
      timestamp: string
    }>('/health')
  }

  // Execute code with enhanced error handling
  async executeCode(request: CodeExecutionRequest): Promise<CodeExecutionResponse> {
    try {
      console.log('🚀 Executing code:', { language: request.language, codeLength: request.code.length })
      
      const response = await fetch(`${BACKEND_URL}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: 'Execution failed' }))
        console.log('❌ Backend error response:', errorData)
        
        // Handle different error response formats
        let errorMessage = 'Execution failed'
        if (typeof errorData === 'string') {
          errorMessage = errorData
        } else if (errorData && typeof errorData === 'object') {
          errorMessage = errorData.detail || errorData.error || errorData.message || JSON.stringify(errorData)
        }
        
        throw new Error(errorMessage)
      }

      const result = await response.json()
      console.log('✅ Backend execution successful:', result)
      
      // Ensure we return a properly formatted response
      return {
        execution_id: result.execution_id || `exec_${Date.now()}`,
        status: result.status || 'completed',
        output: result.output || '',
        error: result.error || '',
        execution_time: result.execution_time || 0,
        memory_used: result.memory_used || 0,
        executor: result.executor || 'unknown',
        test_results: result.test_results || []
      }
    } catch (error) {
      console.error('❌ Code execution failed:', error)
      
      // Check if it's a network error (backend not running)
      if (error instanceof TypeError && error.message.includes('fetch')) {
        return {
          execution_id: `exec_${Date.now()}`,
          status: 'error',
          output: '',
          error: 'Backend service is not available. Please make sure the backend is running on http://localhost:8000',
          execution_time: 0,
          memory_used: 0,
          test_results: []
        }
      }
      
      // Ensure we always return a string error message
      let errorMessage = 'Execution failed'
      if (error instanceof Error) {
        errorMessage = error.message
      } else if (typeof error === 'string') {
        errorMessage = error
      } else if (error && typeof error === 'object') {
        errorMessage = JSON.stringify(error)
      }
      
      return {
        execution_id: `exec_${Date.now()}`,
        status: 'error',
        output: '',
        error: errorMessage,
        execution_time: 0,
        memory_used: 0,
        test_results: []
      }
    }
  }

  // Get execution status
  async getExecutionStatus(executionId: string) {
    return this.request(`/execution/${executionId}`)
  }

  // Assessment
  async assessSubmission(request: any): Promise<any> {
    return this.request('/assess', {
      method: 'POST',
      body: JSON.stringify(request),
    })
  }

  // Send email
  async sendEmail(emailData: {
    to: string
    subject: string
    html: string
  }) {
    return this.request('/send-email', {
      method: 'POST',
      body: JSON.stringify(emailData),
    })
  }
}

// Enhanced WebSocket client for real-time collaboration
export class WebSocketClient {
  private ws: WebSocket | null = null
  private clientId: string
  private sessionId: string | null = null
  private onMessageCallback: ((data: any) => void) | null = null
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5
  private reconnectDelay = 1000
  private autoReconnect = true
  private debounceTimers: Map<string, NodeJS.Timeout> = new Map()

  constructor(clientId: string) {
    this.clientId = clientId
  }

  connect(sessionId: string) {
    this.sessionId = sessionId
    const wsUrl = `${BACKEND_URL.replace('http', 'ws')}/ws/${sessionId}/${this.clientId}`
    this.ws = new WebSocket(wsUrl)

    this.ws.onopen = () => {
      console.log('WebSocket connected')
      this.reconnectAttempts = 0
      this.reconnectDelay = 1000
      
      // Join session immediately
      this.joinSession(sessionId, {
        name: `User ${Math.floor(Math.random() * 1000)}`,
        role: 'student'
      })
    }

    this.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        if (this.onMessageCallback) {
          this.onMessageCallback(data)
        }
      } catch (error) {
        console.error('WebSocket message parse error:', error)
      }
    }

    this.ws.onclose = (event) => {
      console.log('WebSocket disconnected:', event.code, event.reason)
      
      if (this.autoReconnect && this.reconnectAttempts < this.maxReconnectAttempts) {
        this.reconnectAttempts++
        console.log(`Reconnecting... Attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts}`)
        
        setTimeout(() => {
          if (this.sessionId) {
            this.connect(this.sessionId)
          }
        }, this.reconnectDelay)
        
        this.reconnectDelay *= 2 // Exponential backoff
      }
    }

    this.ws.onerror = (error) => {
      console.error('WebSocket error:', error)
    }
  }

  disconnect() {
    this.autoReconnect = false
    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
  }

  // Manual code update (current implementation)
  sendCodeUpdate(code: string) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        type: 'code_update',
        code,
        timestamp: new Date().toISOString()
      }))
    }
  }

  // Automatic code update with debouncing (real-world usage)
  sendCodeUpdateDebounced(code: string, delay: number = 500) {
    const timerKey = 'code_update'
    
    // Clear existing timer
    if (this.debounceTimers.has(timerKey)) {
      clearTimeout(this.debounceTimers.get(timerKey)!)
    }
    
    // Set new timer
    const timer = setTimeout(() => {
      this.sendCodeUpdate(code)
      this.debounceTimers.delete(timerKey)
    }, delay)
    
    this.debounceTimers.set(timerKey, timer)
  }

  // Send cursor position for collaborative editing
  sendCursorPosition(position: { line: number; column: number }) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        type: 'cursor_position',
        position,
        timestamp: new Date().toISOString()
      }))
    }
  }

  // Send chat message
  sendChatMessage(message: string) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        type: 'chat_message',
        message,
        timestamp: new Date().toISOString()
      }))
    }
  }

  // Join a collaboration session
  joinSession(sessionId: string, userInfo: { name: string; role: string }) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        type: 'join_session',
        session_id: sessionId,
        user_info: userInfo,
        timestamp: new Date().toISOString()
      }))
    }
  }

  // Leave a collaboration session
  leaveSession(sessionId: string) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        type: 'leave_session',
        session_id: sessionId,
        timestamp: new Date().toISOString()
      }))
    }
  }

  // Request execution status updates
  subscribeToExecution(executionId: string) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        type: 'subscribe_execution',
        execution_id: executionId,
        timestamp: new Date().toISOString()
      }))
    }
  }

  // Set message handler
  onMessage(callback: (data: any) => void) {
    this.onMessageCallback = callback
  }

  // Get connection status
  getConnectionStatus(): 'connecting' | 'open' | 'closing' | 'closed' {
    if (!this.ws) return 'closed'
    switch (this.ws.readyState) {
      case WebSocket.CONNECTING: return 'connecting'
      case WebSocket.OPEN: return 'open'
      case WebSocket.CLOSING: return 'closing'
      case WebSocket.CLOSED: return 'closed'
      default: return 'closed'
    }
  }

  // Check if connected
  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN
  }
}

// Export singleton instance
export const backendAPI = new BackendAPI() 