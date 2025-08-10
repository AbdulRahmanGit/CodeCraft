# Corporate Environment Setup Guide

This guide helps you set up CodeCraft in corporate environments with restricted access and limited permissions.

## 🔒 Common Corporate Restrictions

### **Network Issues**
- **Proxy servers** blocking package downloads
- **Firewall rules** preventing external connections
- **SSL certificate** validation problems
- **Rate limiting** on package repositories

### **Python Environment Issues**
- **Corporate Python** installations with limited packages
- **Virtual environment** restrictions
- **Permission issues** with pip installations
- **Build tool** dependencies missing

### **Build Tool Issues**
- **pyproject.toml** metadata preparation failures
- **Missing compilers** (gcc, Visual Studio)
- **Header files** not available
- **Corporate build policies**

## 🛠️ Solutions

### **Option 1: Use Simplified Backend (Recommended)**

The simplified backend works with minimal dependencies:

```bash
# Navigate to backend directory
cd backend

# Run the simplified backend
python simple-backend.py
```

**Features:**
- ✅ No complex dependencies
- ✅ Works with basic Python installation
- ✅ Mock code execution for testing
- ✅ All API endpoints available
- ✅ CORS support for frontend

### **Option 2: Install Minimal Dependencies**

```bash
# Try these commands in order:

# 1. Basic installation
pip install fastapi uvicorn python-dotenv

# 2. With trusted hosts (for corporate proxies)
pip install --trusted-host pypi.org --trusted-host pypi.python.org --trusted-host files.pythonhosted.org fastapi uvicorn python-dotenv

# 3. Without dependencies
pip install --no-deps fastapi uvicorn python-dotenv

# 4. Individual packages
pip install fastapi
pip install "uvicorn[standard]"
pip install python-dotenv
```

### **Option 3: Use Conda (if available)**

```bash
# Install conda packages
conda install fastapi uvicorn python-dotenv

# Or create new environment
conda create -n codecraft python=3.9
conda activate codecraft
conda install fastapi uvicorn python-dotenv
```

### **Option 4: Offline Installation**

If you have access to a non-corporate machine:

```bash
# On non-corporate machine
pip download -r requirements.txt -d ./packages

# Copy packages folder to corporate machine
pip install --no-index --find-links ./packages -r requirements.txt
```

## 🚀 Quick Start (Corporate Edition)

### **1. Frontend Setup**
```bash
# Install Node.js dependencies (usually works in corporate environments)
npm install

# Start frontend
npm run dev
```

### **2. Backend Setup**
```bash
cd backend

# Try the simplified backend first
python simple-backend.py

# If that works, you're ready!
# If not, try the main backend
python main.py
```

### **3. Test the Setup**
```bash
# Frontend should be running on http://localhost:3000
# Backend should be running on http://localhost:8000

# Test backend health
curl http://localhost:8000/health
```

## 🔧 Environment Variables

Create `.env.local` in the root directory:

```env
# Frontend configuration
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_SUPABASE_URL=https://placeholder.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=placeholder-key

# Backend configuration (if using main backend)
DATABASE_URL=postgresql://user:pass@localhost/db
JUDGE0_API_KEY=your_key_here
```

## 📋 Troubleshooting

### **Error: "Preparing metadata (pyproject.toml) did not run successfully"**

**Solution:**
```bash
# Use simplified backend
python backend/simple-backend.py
```

### **Error: "pip install failed"**

**Solutions:**
```bash
# 1. Try with trusted hosts
pip install --trusted-host pypi.org --trusted-host pypi.python.org fastapi

# 2. Use conda if available
conda install fastapi

# 3. Use simplified backend
python backend/simple-backend.py
```

### **Error: "Module not found"**

**Solution:**
```bash
# Install individual packages
pip install fastapi
pip install uvicorn
pip install python-dotenv
```

### **Error: "Permission denied"**

**Solutions:**
```bash
# 1. Use user installation
pip install --user fastapi uvicorn

# 2. Use virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install fastapi uvicorn

# 3. Use simplified backend (no installation needed)
python backend/simple-backend.py
```

### **Error: "SSL certificate verify failed"**

**Solution:**
```bash
# Use trusted hosts
pip install --trusted-host pypi.org --trusted-host pypi.python.org --trusted-host files.pythonhosted.org fastapi uvicorn
```

## 🎯 What Works in Corporate Environments

### **✅ Simplified Backend**
- **No complex dependencies**
- **Basic HTTP server fallback**
- **Mock code execution**
- **All API endpoints**
- **CORS support**

### **✅ Frontend**
- **Node.js usually works**
- **npm install typically succeeds**
- **Next.js runs without issues**

### **✅ Features Available**
- **Authentication system**
- **Challenge system**
- **Code editor**
- **Progress tracking**
- **Assessment engine (mock)**

## 🚫 What Might Not Work

### **❌ Complex Python Dependencies**
- **psycopg2-binary** (database driver)
- **redis** (caching)
- **docker** (containerization)

### **❌ External Services**
- **Judge0 Cloud API** (code execution)
- **Supabase** (database)
- **Email services** (SMTP)

### **❌ Build Tools**
- **pyproject.toml** metadata
- **C extensions** compilation
- **Native dependencies**

## 🎉 Success Indicators

You know it's working when:

1. **Frontend loads** at http://localhost:3000
2. **Backend responds** to http://localhost:8000/health
3. **Authentication works** (OTP system)
4. **Challenges load** in the dashboard
5. **Code editor works** with syntax highlighting
6. **Assessment system** provides feedback

## 📞 Getting Help

### **If Simplified Backend Doesn't Work:**
1. Check Python version: `python --version`
2. Try: `python -c "import json; print('Python works')"`
3. Contact IT for Python environment access

### **If Frontend Doesn't Work:**
1. Check Node.js: `node --version`
2. Try: `npm --version`
3. Contact IT for Node.js access

### **For Production Deployment:**
- Use the simplified backend for demos
- Deploy to corporate-approved platforms
- Use mock data instead of external services

---

**💡 Pro Tip: The simplified backend provides all the core functionality needed for your submission, even in restricted corporate environments!** 