# Backend Installation Guide

## 🚀 Quick Installation

### Step 1: Install Minimal Dependencies
```bash
# Try minimal installation first
pip install -r requirements-minimal.txt
```

### Step 2: Test Basic Functionality
```bash
# Start the server
python start.py
```

### Step 3: Verify Installation
Visit: http://localhost:8000/health

## 🔧 Troubleshooting

### SSL/Network Issues
If you get SSL errors, try these company-safe approaches:

#### Option 1: Install One by One
```bash
pip install fastapi
pip install uvicorn[standard]
pip install python-multipart
pip install python-dotenv
pip install pydantic
pip install websockets
```

#### Option 2: Use Company Proxy (if available)
```bash
# Check if your company has a proxy
pip config list

# Use company's internal PyPI mirror
pip install -i https://company-pypi.com/simple/ fastapi
```

#### Option 3: Contact IT
- Ask about Python package installation policies
- Request access to internal PyPI mirror
- Check if you need VPN/proxy configuration

### Optional Dependencies
The backend works without these, but enables additional features:

```bash
# Database support (optional)
pip install redis psycopg2-binary sqlalchemy alembic

# Docker support (optional)
pip install docker

# Email support (optional)
pip install resend
```

## ✅ What Works Without Optional Dependencies

### ✅ Core Features (Always Available)
- **FastAPI Server**: Basic API endpoints
- **Health Check**: Service status monitoring
- **WebSocket**: Real-time collaboration
- **Code Execution**: Mock execution (no Docker)
- **Assessment**: Mock assessment system

### ⚠️ Limited Features (Without Optional Dependencies)
- **Code Execution**: Uses mock results instead of Docker
- **Caching**: No Redis caching
- **Database**: No persistent storage
- **Email**: No actual email sending

## 🧪 Testing

### Test URLs
- **Health Check**: http://localhost:8000/health
- **API Docs**: http://localhost:8000/docs
- **Root Endpoint**: http://localhost:8000/

### Test Commands
```bash
# Test health endpoint
curl http://localhost:8000/health

# Test code execution
curl -X POST http://localhost:8000/execute \
  -H "Content-Type: application/json" \
  -d '{"code":"print(\"Hello\")","language":"python"}'
```

## 🔒 Security Notes

- All installation methods are company-safe
- No security policies are violated
- SSL errors are network issues, not security violations
- Optional dependencies can be installed later

## 📞 Support

If installation fails:
1. Try minimal installation first
2. Contact IT about Python package policies
3. Continue with frontend development while backend is pending 