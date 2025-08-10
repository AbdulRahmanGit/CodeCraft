// Judge0 Client for Code Execution
// Supports 60+ programming languages

export interface Judge0Submission {
  source_code: string
  language_id: number
  stdin?: string
  expected_output?: string
  cpu_time_limit?: number
  memory_limit?: number
}

export interface Judge0Result {
  token: string
  status: {
    id: number
    description: string
  }
  stdout?: string
  stderr?: string
  compile_output?: string
  time?: string
  memory?: string
}

export class Judge0Client {
  private apiKey: string | null = null
  private baseUrl: string = 'https://judge0-ce.p.rapidapi.com'
  private isEnabled: boolean = false

  constructor() {
    this.apiKey = process.env.NEXT_PUBLIC_JUDGE0_API_KEY || null
    this.isEnabled = !!this.apiKey
  }

  // Language ID mapping for Judge0
  private getLanguageId(language: string): number {
    const languageMap: Record<string, number> = {
      'python': 71,      // Python 3.8
      'javascript': 63,  // JavaScript (Node.js 12.14.0)
      'java': 62,        // Java (OpenJDK 13.0.1)
      'cpp': 54,         // C++ (GCC 9.2.0)
      'c': 50,           // C (GCC 9.2.0)
      'csharp': 51,      // C# (Mono 6.6.0.161)
      'go': 60,          // Go (1.13.5)
      'rust': 73,        // Rust (1.40.0)
      'php': 68,         // PHP (7.4.1)
      'ruby': 72,        // Ruby (2.7.0)
      'swift': 83,       // Swift (5.2.3)
      'kotlin': 78,      // Kotlin (1.3.70)
      'scala': 81,       // Scala (2.13.2)
      'r': 80,           // R (4.0.0)
      'dart': 87,        // Dart (2.7.2)
    }
    return languageMap[language.toLowerCase()] || 71 // Default to Python
  }

  async submitCode(submission: Judge0Submission): Promise<{ token: string }> {
    if (!this.isEnabled) {
      throw new Error('Judge0 API key not configured. Please set NEXT_PUBLIC_JUDGE0_API_KEY environment variable.')
    }

    try {
      const response = await fetch(`${this.baseUrl}/submissions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-RapidAPI-Key': this.apiKey!,
          'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com'
        },
        body: JSON.stringify({
          source_code: submission.source_code,
          language_id: submission.language_id,
          stdin: submission.stdin || '',
          expected_output: submission.expected_output || '',
          cpu_time_limit: submission.cpu_time_limit || 5,
          memory_limit: submission.memory_limit || 512000
        })
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Judge0 submission failed: ${response.status} - ${errorText}`)
      }

      return response.json()
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Judge0 submission error: ${error.message}`)
      }
      throw new Error('Judge0 submission failed with unknown error')
    }
  }

  async getResult(token: string): Promise<Judge0Result> {
    if (!this.isEnabled) {
      throw new Error('Judge0 API key not configured. Please set NEXT_PUBLIC_JUDGE0_API_KEY environment variable.')
    }

    try {
      const response = await fetch(`${this.baseUrl}/submissions/${token}`, {
        headers: {
          'X-RapidAPI-Key': this.apiKey!,
          'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com'
        }
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Judge0 result fetch failed: ${response.status} - ${errorText}`)
      }

      return response.json()
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Judge0 result fetch error: ${error.message}`)
      }
      throw new Error('Judge0 result fetch failed with unknown error')
    }
  }

  async executeCode(code: string, language: string, testCases: any[] = []): Promise<any> {
    try {
      // Submit code
      const submission = await this.submitCode({
        source_code: code,
        language_id: this.getLanguageId(language),
        stdin: testCases.length > 0 ? testCases[0].input : '',
        expected_output: testCases.length > 0 ? testCases[0].expected : ''
      })

      // Poll for results
      let result: Judge0Result | null = null
      let attempts = 0
      const maxAttempts = 30

      while (attempts < maxAttempts) {
        result = await this.getResult(submission.token)
        
        // Check if execution is complete
        if (result.status.id > 2) { // Status > 2 means processing is complete
          break
        }
        
        await new Promise(resolve => setTimeout(resolve, 1000)) // Wait 1 second
        attempts++
      }

      if (!result || attempts >= maxAttempts) {
        throw new Error('Execution timeout')
      }

      // Format result for CodeCraft
      return {
        execution_id: submission.token,
        status: result.status.description.toLowerCase(),
        output: result.stdout || '',
        error: result.stderr || result.compile_output || '',
        execution_time: result.time ? parseFloat(result.time) * 1000 : 0, // Convert to ms
        memory_used: result.memory ? parseInt(result.memory) : 0,
        test_results: testCases.map((testCase, index) => ({
          test_case: index + 1,
          status: result.stdout?.trim() === testCase.expected ? 'passed' : 'failed',
          output: result.stdout || '',
          expected: testCase.expected
        }))
      }

    } catch (error) {
      console.error('Judge0 execution error:', error)
      if (error instanceof Error) {
        throw new Error(`Judge0 execution failed: ${error.message}`)
      }
      throw new Error('Judge0 execution failed with unknown error')
    }
  }

  isServiceEnabled(): boolean {
    return this.isEnabled
  }

  getSupportedLanguages(): string[] {
    return [
      'python', 'javascript', 'java', 'cpp', 'c', 'csharp',
      'go', 'rust', 'php', 'ruby', 'swift', 'kotlin',
      'scala', 'r', 'dart'
    ]
  }
}

export const judge0Client = new Judge0Client() 