# 🧪 CodeCraft Platform - Test Suite

This folder contains all automated tests and debugging tools for the CodeCraft platform.

## 📁 Test Files Overview

### 🔐 Authentication & Session Tests
- **`test-logout-functionality.js`** - Tests logout functionality and middleware protection
- **`test-session-management.js`** - Tests JWT session management and token refresh
- **`test-login-navigation.js`** - Tests login flow and navigation
- **`test-frontend-otp.js`** - Tests OTP authentication flow

### 💻 Code Execution Tests
- **`test-backend-execution.js`** - Tests backend code execution API
- **`test-simple-execution.js`** - Simple code execution test
- **`test-code-execution.js`** - Comprehensive code execution testing
- **`test-challenge-execution.js`** - Tests challenge execution functionality

### 🎯 Judge0 Integration Tests
- **`test-judge0-quick.js`** - Quick Judge0 setup test
- **`test-judge0-simple.js`** - Simple Judge0 execution test
- **`test-judge0-setup.js`** - Judge0 installation verification
- **`test-judge0-direct.py`** - Direct Judge0 API testing (Python)
- **`test-simple-judge0.py`** - Simple Judge0 test (Python)
- **`test-backend-judge0.js`** - Backend Judge0 integration test
- **`test-app-judge0.js`** - Full app Judge0 integration test
- **`judge0-example.js`** - Judge0 usage examples

### 🔧 Backend & System Tests
- **`test-backend-health.js`** - Backend health check
- **`test-backend-simple.js`** - Simple backend connectivity test
- **`test-backend-direct.py`** - Direct backend testing (Python)
- **`test-hybrid-debug.py`** - Hybrid executor debugging (Python)
- **`debug-executors.py`** - Code executor debugging tools

### 🎨 UI & Feature Tests
- **`test-file-upload.js`** - File upload functionality testing
- **`test-monaco-editor.js`** - Monaco editor visibility and functionality
- **`test-complete-system.js`** - End-to-end system testing
- **`test-email-flow.js`** - Email OTP flow testing

## 🚀 Running Tests

### Prerequisites
```bash
# Install dependencies
npm install

# Install Puppeteer for browser tests
npm install puppeteer

# Start the development server
npm run dev

# Start the backend (in another terminal)
cd backend && python main.py
```

### Running Specific Tests

#### Authentication Tests
```bash
node tests/test-logout-functionality.js
node tests/test-session-management.js
node tests/test-login-navigation.js
```

#### Code Execution Tests
```bash
node tests/test-backend-execution.js
node tests/test-simple-execution.js
node tests/test-code-execution.js
```

#### Judge0 Tests
```bash
node tests/test-judge0-quick.js
node tests/test-judge0-simple.js
python tests/test-judge0-direct.py
```

#### UI Tests
```bash
node tests/test-file-upload.js
node tests/test-monaco-editor.js
node tests/test-complete-system.js
```

### Running All Tests
```bash
# Run all JavaScript tests
for file in tests/test-*.js; do
  echo "Running $file..."
  node "$file"
done

# Run all Python tests
for file in tests/test-*.py; do
  echo "Running $file..."
  python "$file"
done
```

## 📊 Test Categories

### 🔴 Critical Tests (Must Pass)
- `test-logout-functionality.js` - Session security
- `test-backend-health.js` - Backend connectivity
- `test-session-management.js` - Authentication system

### 🟡 Important Tests (Should Pass)
- `test-file-upload.js` - File operations
- `test-monaco-editor.js` - Code editor functionality
- `test-challenge-execution.js` - Challenge system

### 🟢 Optional Tests (Nice to Have)
- `test-judge0-*.js` - Judge0 integration
- `test-complete-system.js` - End-to-end testing
- `test-email-flow.js` - Email functionality

## 🐛 Debugging Tools

### Backend Debugging
- **`debug-executors.py`** - Debug code execution engines
- **`test-hybrid-debug.py`** - Debug hybrid executor

### Frontend Debugging
- **`test-monaco-editor.js`** - Debug Monaco editor issues
- **`test-file-upload.js`** - Debug file upload problems

## 📝 Test Results

Tests will output results in the following format:
- ✅ **Success** - Test passed
- ❌ **Failure** - Test failed
- 🔄 **In Progress** - Test running
- ⚠️ **Warning** - Test completed with warnings

## 🎯 Demo Preparation

For demo preparation, run these critical tests:
```bash
# 1. Test authentication
node tests/test-logout-functionality.js

# 2. Test backend connectivity
node tests/test-backend-health.js

# 3. Test file upload
node tests/test-file-upload.js

# 4. Test code execution
node tests/test-simple-execution.js
```

## 📚 Additional Resources

- **Documentation**: See `../README.md` for project overview
- **Setup Guides**: See `../JUDGE0_QUICK_SETUP.md` for Judge0 setup
- **Session Management**: See `../SESSION_MANAGEMENT_IMPROVEMENTS.md` for auth details
- **Showcase Guide**: See `../SHOWCASE_GUIDE.md` for demo preparation 