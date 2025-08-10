# CodeCraft Platform - Project Overview

## 🎯 What is CodeCraft?

CodeCraft is a modern, interactive coding education platform designed to help developers learn and practice programming skills through hands-on challenges and real-time code execution. Built with cutting-edge technologies, it provides a seamless learning experience for both beginners and experienced developers.

## 🏗️ Architecture Overview

### Frontend (Next.js 14)
- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Code Editor**: Monaco Editor (VS Code's editor)
- **State Management**: React Hooks + Context
- **Authentication**: JWT-based with OTP verification

### Backend (FastAPI)
- **Framework**: FastAPI (Python)
- **Code Execution**: Judge0 API integration
- **Email Service**: SMTP with Gmail app passwords
- **Authentication**: JWT token management
- **API**: RESTful endpoints with async support

### Database (Supabase)
- **Platform**: Supabase (PostgreSQL)
- **Authentication**: Built-in auth with custom OTP
- **Real-time**: WebSocket support for live updates
- **Storage**: User data, challenges, and progress tracking

## 🚀 Key Features

### 🔐 Secure Authentication
- **OTP-based login** via email verification
- **JWT token management** with automatic refresh
- **Session persistence** across browser sessions
- **Protected routes** with middleware validation

### 💻 Advanced Code Editor
- **Monaco Editor integration** (same as VS Code)
- **Multi-language support** (Python, JavaScript, Java, C++, etc.)
- **Real-time execution** with instant feedback
- **File management** with save/load functionality
- **Syntax highlighting** and IntelliSense
- **Error reporting** with detailed stack traces

### 🎯 Challenge System
- **Domain-specific challenges** (QEA, Full Stack, etc.)
- **Automated testing** with test case validation
- **Progress tracking** and completion metrics
- **Performance analytics** (execution time, memory usage)

### 📊 Learning Analytics
- **User progress tracking** across challenges
- **Performance metrics** for code execution
- **Completion statistics** and achievements
- **Learning path recommendations**

## 🧭 Navigation Guide

### Main Navigation
The platform uses a **left-side navigation panel** for all primary features:

- **🏠 Dashboard**: Overview of user progress and recent activity
- **📝 Code Editor**: Full-featured code editor with execution capabilities
- **🎯 Challenges**: Browse and attempt coding challenges by domain
- **📊 Progress**: View learning analytics and completion statistics
- **⚙️ Settings**: User preferences and account management

### Code Editor Access
- **Primary Access**: Use the left navigation panel → "Code Editor"
- **Direct URL**: Navigate to `/code-editor`
- **Challenge Integration**: Code editor is embedded in challenge pages

### User Interface
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Dark/Light Theme**: Toggle between themes
- **Accessibility**: Keyboard shortcuts and screen reader support
- **Modern UI**: Clean, professional interface with smooth animations

## 🔧 Technical Implementation

### Code Execution Flow
1. **User writes code** in Monaco Editor
2. **Code is sent** to FastAPI backend
3. **Judge0 API** executes code in sandboxed environment
4. **Results returned** with execution metrics
5. **Real-time feedback** displayed to user

### Authentication Flow
1. **User enters email** on login page
2. **OTP sent** via SMTP email service
3. **User verifies OTP** to authenticate
4. **JWT token issued** for session management
5. **Automatic refresh** maintains session

### Data Persistence
- **User sessions**: JWT tokens with refresh mechanism
- **Code files**: Local storage with auto-save
- **Progress data**: Supabase database
- **Challenge data**: Database with test cases

## 🚧 Prototype Status

### ✅ Completed Features
- **Core Authentication**: OTP-based login system
- **Code Editor**: Monaco Editor with multi-language support
- **Code Execution**: Judge0 integration with real-time feedback
- **Database Integration**: Supabase setup with user management
- **Basic UI**: Responsive design with navigation
- **File Management**: Save/load functionality for code files
- **Challenge Framework**: Basic challenge system structure

### 🔄 In Development
- **Advanced Challenge Types**: QEA and Full Stack challenges
- **Enhanced Analytics**: Detailed learning progress tracking
- **Collaboration Features**: Real-time code sharing
- **Performance Optimization**: Caching and optimization
- **Mobile Experience**: Enhanced mobile responsiveness

### 📋 Planned Features
- **Video Tutorials**: Integrated learning content
- **Community Features**: User forums and discussions
- **Advanced Testing**: Custom test case creation
- **Gamification**: Points, badges, and leaderboards
- **API Documentation**: Comprehensive API reference
- **Deployment Tools**: CI/CD pipeline setup

### 🎨 UI/UX Polish Required
- **Design System**: Consistent component library
- **Animations**: Smooth transitions and micro-interactions
- **Loading States**: Better loading indicators
- **Error Handling**: Improved error messages and recovery
- **Accessibility**: WCAG compliance improvements
- **Mobile Optimization**: Enhanced mobile experience

## 🛠️ Development Setup

### Quick Start
1. **Clone repository** and install dependencies
2. **Configure environment variables** (see SETUP.md)
3. **Start backend** (`python main.py`)
4. **Start frontend** (`npm run dev`)
5. **Access platform** at `http://localhost:3000`

### Environment Requirements
- **Node.js 18+** and **npm 9+**
- **Python 3.8+** and **pip**
- **Supabase account** for database
- **Gmail account** with app password for email
- **RapidAPI account** for Judge0 service

## 🔒 Security Features

### Authentication Security
- **OTP verification** prevents unauthorized access
- **JWT tokens** with secure expiration
- **HTTPS enforcement** in production
- **Rate limiting** on API endpoints
- **Input validation** and sanitization

### Code Execution Security
- **Sandboxed environment** via Judge0
- **Resource limits** (CPU, memory, time)
- **Network isolation** for security
- **Input validation** for code submissions

### Data Security
- **Encrypted connections** to database
- **Secure API keys** management
- **User data privacy** compliance
- **Regular security audits**

## 📈 Performance Metrics

### Current Performance
- **Page Load Time**: < 2 seconds
- **Code Execution**: < 5 seconds average
- **Database Queries**: Optimized with indexes
- **Memory Usage**: Efficient resource management

### Optimization Targets
- **Page Load Time**: < 1 second
- **Code Execution**: < 3 seconds average
- **Concurrent Users**: Support for 100+ users
- **Mobile Performance**: Optimized for mobile devices

## 🤝 Contributing

### Development Guidelines
- **Code Style**: Follow TypeScript and Python best practices
- **Testing**: Write unit and integration tests
- **Documentation**: Maintain comprehensive documentation
- **Security**: Follow security best practices
- **Performance**: Optimize for speed and efficiency

### Getting Started
1. **Fork the repository**
2. **Create feature branch**
3. **Make changes** following guidelines
4. **Test thoroughly**
5. **Submit pull request**

## 📞 Support

### Getting Help
- **Documentation**: Check SETUP.md and this file
- **Issues**: Create GitHub issues for bugs
- **Discussions**: Use GitHub Discussions for questions
- **Email**: Contact development team directly

### Common Issues
- **Setup problems**: See troubleshooting section in SETUP.md
- **Code execution**: Check Judge0 quota and configuration
- **Authentication**: Verify email and JWT settings
- **Database**: Ensure Supabase is properly configured

---

**Note**: This is a prototype version of CodeCraft. While core functionality is implemented, additional polish and features are planned for the production release. The platform is fully functional for development and testing purposes. 