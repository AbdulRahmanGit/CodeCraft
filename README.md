# CodeCraft - Learning Platform

A comprehensive learning platform for Quality Engineering & Automation (QEA) and Full Stack Development with hands-on challenges, real-time code execution, and personalized learning paths.

## 🚀 Features

### **Core Learning System**
- **Domain-Specific Challenges**: QEA, Full Stack, Cloud, Security, and DevOps
- **Real Assessment Engine**: Automated test case evaluation with scoring
- **Progress Tracking**: Comprehensive user progress with analytics
- **Multi-language Support**: Python, JavaScript, Java, C++, and more

### **Code Execution & Assessment**
- **Hybrid Execution Engine**: Judge0 Cloud API with fallback to local execution
- **Test Case Validation**: Automated assessment with detailed feedback
- **Performance Metrics**: Execution time, memory usage, and scoring
- **Real-time Results**: Instant feedback on code submissions

### **User Experience**
- **Modern UI/UX**: Beautiful, responsive design with dark theme
- **Monaco Editor**: Professional code editor with syntax highlighting
- **Progress Dashboard**: Visual progress tracking and statistics
- **Challenge Management**: Structured learning paths with difficulty progression

### **Authentication & Security**
- **OTP-based Authentication**: Secure email-based login system
- **Session Management**: JWT-based secure sessions
- **Protected Routes**: Role-based access control
- **Input Validation**: Comprehensive security measures

## 🏗️ Architecture

```
Frontend (Next.js 14) → API Routes → Backend (FastAPI) → Database (PostgreSQL)
                    ↓
              Code Execution (Judge0) + Assessment Engine
```

### **Technology Stack**
- **Frontend**: Next.js 14, TypeScript, Tailwind CSS, Monaco Editor
- **Backend**: FastAPI, Python, Docker
- **Database**: PostgreSQL (Supabase)
- **Code Execution**: Judge0 Cloud API
- **Authentication**: JWT, OTP
- **Deployment**: Vercel (Frontend), Render (Backend)

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API Routes
│   │   ├── auth/          # Authentication endpoints
│   │   ├── challenges/    # Challenge management
│   │   ├── submissions/   # Code submission & assessment
│   │   └── progress/      # User progress tracking
│   ├── challenges/        # Challenge pages
│   ├── code-editor/       # Code editor interface
│   └── dashboard/         # User dashboard
├── components/            # Reusable components
│   ├── ui/               # UI components
│   └── enhanced-monaco-editor.tsx
├── lib/                  # Utilities and services
│   ├── backend.ts        # Backend API client
│   ├── hooks.ts          # Custom React hooks
│   ├── supabase.ts       # Database operations
│   └── session-manager.ts # Session management
└── types/                # TypeScript definitions

backend/
├── main.py              # FastAPI application
├── services/            # Business logic
│   ├── judge0_executor.py
│   ├── email_service.py
│   └── challenge_service.py
└── models/              # Data models
```

## 🎯 Challenge System

### **Challenge Structure**
```typescript
interface Challenge {
  id: number
  title: string
  description: string
  domain: 'qea' | 'fullstack' | 'cloud' | 'security' | 'devops'
  difficulty: 'easy' | 'medium' | 'hard'
  instructions: string[]
  starterCode: string
  testCases: TestCase[]
  expectedOutput: string
  timeLimit: number
  points: number
}
```

### **Assessment Process**
1. **Code Submission**: User submits code via Monaco Editor
2. **Test Execution**: Code runs against predefined test cases
3. **Result Analysis**: Automated scoring and feedback generation
4. **Progress Update**: User progress and statistics updated
5. **Detailed Feedback**: Test case results with input/output comparison

### **Scoring System**
- **Test Case Pass/Fail**: Each test case contributes to overall score
- **Performance Metrics**: Execution time and memory usage tracking
- **Difficulty Weighting**: Harder challenges worth more points
- **Completion Tracking**: Progress saved for learning analytics

## 🚀 Getting Started

### **Prerequisites**
- Node.js 18+
- Python 3.8+
- PostgreSQL database
- Judge0 Cloud API key (optional)

### **Frontend Setup**
```bash
# Install dependencies
npm install

# Set environment variables
cp env.example .env.local
# Edit .env.local with your configuration

# Run development server
npm run dev
```

### **Backend Setup**
```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Set environment variables
cp env.example .env
# Edit .env with your configuration

# Run development server
python main.py
```

### **Database Setup**
```sql
-- Run the schema.sql file in your PostgreSQL database
-- This creates all necessary tables and sample data
```

## 🔧 Configuration

### **Environment Variables**

**Frontend (.env.local)**
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_key
NEXT_PUBLIC_API_URL=http://localhost:8000
RESEND_API_KEY=your_resend_key
```

**Backend (.env)**
```env
DATABASE_URL=your_postgres_url
JUDGE0_API_KEY=your_judge0_key
JUDGE0_URL=https://judge0-ce.p.rapidapi.com
SMTP_HOST=your_smtp_host
SMTP_PORT=587
SMTP_USER=your_smtp_user
SMTP_PASS=your_smtp_password
```

## 📊 Features Overview

### **Learning Domains**
- **QEA**: Unit testing, automation, Selenium, API testing
- **Full Stack**: React, Node.js, databases, authentication
- **Cloud**: AWS, Azure, containerization, serverless
- **Security**: OWASP, penetration testing, secure coding
- **DevOps**: CI/CD, Docker, Kubernetes, monitoring

### **Code Execution**
- **Supported Languages**: Python, JavaScript, Java, C++, C#, Go, Rust
- **Execution Environment**: Sandboxed containers with resource limits
- **Error Handling**: Comprehensive error reporting and debugging
- **Performance Monitoring**: Real-time execution metrics

### **User Analytics**
- **Progress Tracking**: Challenge completion rates and scores
- **Learning Analytics**: Time spent, difficulty progression
- **Performance Metrics**: Average scores, improvement trends
- **Achievement System**: Badges and milestones

## 🎨 UI/UX Features

### **Design System**
- **Dark Theme**: Modern dark interface with blue accents
- **Responsive Design**: Mobile-first approach
- **Accessibility**: WCAG compliant components
- **Animations**: Smooth transitions and micro-interactions

### **Code Editor**
- **Monaco Editor**: Professional IDE-like experience
- **Syntax Highlighting**: Support for multiple languages
- **Auto-completion**: Intelligent code suggestions
- **Error Detection**: Real-time syntax checking

### **Dashboard**
- **Progress Overview**: Visual progress indicators
- **Statistics Cards**: Key metrics at a glance
- **Recent Activity**: Latest submissions and achievements
- **Quick Actions**: Easy navigation to key features

## 🔒 Security Features

### **Authentication**
- **OTP Verification**: Email-based one-time passwords
- **Session Management**: Secure JWT token handling
- **Rate Limiting**: Protection against brute force attacks
- **Input Sanitization**: XSS and injection prevention

### **Code Execution**
- **Sandboxed Environment**: Isolated execution containers
- **Resource Limits**: CPU and memory restrictions
- **Network Isolation**: No external network access
- **Timeout Protection**: Automatic execution termination

## 🚀 Deployment

### **Frontend (Vercel)**
```bash
# Deploy to Vercel
vercel --prod
```

### **Backend (Render)**
1. Connect GitHub repository
2. Set environment variables
3. Deploy automatically on push

### **Database (Supabase)**
1. Create new Supabase project
2. Run schema.sql
3. Configure environment variables

## 📈 Performance

### **Optimizations**
- **Code Splitting**: Lazy-loaded components
- **Caching**: Redis for session and result caching
- **CDN**: Global content delivery
- **Database Indexing**: Optimized queries

### **Monitoring**
- **Error Tracking**: Comprehensive error logging
- **Performance Metrics**: Response time monitoring
- **User Analytics**: Usage pattern analysis
- **Health Checks**: System status monitoring

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Check the documentation
- Review the troubleshooting guide

---

**Built with ❤️ for the coding community** 