# 🚀 Azure Monorepo Deployment Guide for CodeCraft

## **Overview**
This guide will help you deploy your entire CodeCraft platform (Next.js frontend + FastAPI backend) to Azure App Service as a single resource using the monorepo approach.

## **✅ What This Approach Gives You**

### **🎯 Benefits:**
- **Single Resource**: One Azure App Service for everything
- **Cost Effective**: Pay for one service instead of multiple
- **Simplified Management**: Single deployment, single monitoring
- **Easier Scaling**: Scale both services together
- **Unified Logging**: All logs in one place

### **🔧 How It Works:**
1. **Startup Script**: `startup.sh` launches both services
2. **Port Management**: Backend on 8000, Frontend on 3000
3. **Process Monitoring**: Automatic restart if services crash
4. **Health Checks**: Built-in monitoring for both services

## **📋 Pre-Deployment Checklist**

### **1. Required Services**
- ✅ **Azure Account**: Active subscription
- ✅ **Supabase Project**: PostgreSQL database ready
- ✅ **RapidAPI Account**: Judge0 API access
- ✅ **GitHub Repository**: Code pushed and ready

### **2. Environment Variables**
```bash
# Core Configuration
ENVIRONMENT=production
BACKEND_PORT=8000
FRONTEND_PORT=3000

# Database
SUPABASE_DB_URL=postgresql://postgres:password@db.project.supabase.co:5432/postgres

# Judge0 API
JUDGE0_API_KEY=your_rapidapi_key

# Security
JWT_SECRET=your_very_long_random_secret
FRONTEND_URL=https://your-app.azurewebsites.net
```

## **🚀 Deployment Steps**

### **Step 1: Prepare Your Repository**
```bash
# Ensure all changes are committed
git add .
git commit -m "Ready for Azure monorepo deployment"
git push origin main
```

### **Step 2: Create Azure App Service**
1. **Azure Portal** → **App Services** → **Create**
2. **Resource Group**: Create new `codecraft-rg`
3. **Name**: `codecraft-monorepo`
4. **Runtime Stack**: **Python 3.11**
5. **Operating System**: **Linux**
6. **Region**: Choose closest to your users
7. **Pricing Plan**: **Basic B1** (or higher for production)

### **Step 3: Configure Startup Command**
In Azure App Service → **Configuration** → **General settings**:

**Startup Command:**
```bash
./startup-azure.sh
```

**Important:** Use `startup-azure.sh` specifically for Azure deployment as it handles the port 8080 requirement.

### **Step 4: Set Environment Variables**
In Azure App Service → **Configuration** → **Application settings**:

```env
# Core Configuration
ENVIRONMENT=production

# Database
SUPABASE_DB_URL=your_supabase_connection_string

# Judge0 API
JUDGE0_API_KEY=your_rapidapi_key

# Security
JWT_SECRET=your_jwt_secret
FRONTEND_URL=https://your-app.azurewebsites.net

# Build Configuration
SCM_DO_BUILD_DURING_DEPLOYMENT=true
```

### **Step 5: Deploy from GitHub**
1. **Deployment Center** → **GitHub**
2. **Connect** your repository
3. **Branch**: `main`
4. **Build Provider**: **App Service Build Service**
5. **Deploy**

## **🔧 How the Startup Script Works**

### **1. Service Launch Sequence**
```bash
# 1. Start FastAPI backend
cd backend
python start.py &

# 2. Wait for backend health check
curl http://localhost:8000/health

# 3. Start Next.js frontend
cd frontend
npm run build
npm start &

# 4. Wait for frontend health check
curl http://localhost:3000
```

### **2. Process Monitoring**
- **Health Checks**: Every 30 seconds
- **Auto-restart**: If any service crashes
- **Port Management**: Prevents conflicts
- **Logging**: Unified output for debugging

### **3. Port Configuration**
- **Backend**: Port 8000 (FastAPI)
- **Frontend**: Port 3000 (Next.js)
- **Azure**: Routes traffic to appropriate service

## **📊 Monitoring & Health Checks**

### **Health Endpoints**
```bash
# Backend Health
GET https://your-app.azurewebsites.net:8000/health

# Frontend Health
GET https://your-app.azurewebsites.net:3000
```

### **Azure Monitoring**
- **Application Insights**: Built-in performance monitoring
- **Log Analytics**: Centralized logging
- **Metrics**: CPU, memory, response times
- **Alerts**: Automatic notifications for issues

## **🧪 Testing After Deployment**

### **1. Basic Connectivity**
```bash
# Health check
curl https://your-app.azurewebsites.net:8000/health

# Frontend
curl https://your-app.azurewebsites.net:3000
```

### **2. Service Integration**
```bash
# Test backend API
curl -X GET https://your-app.azurewebsites.net:8000/api/challenges

# Test frontend
open https://your-app.azurewebsites.net:3000
```

### **3. Database Connection**
```bash
# Test database connectivity
curl -X POST https://your-app.azurewebsites.net:8000/api/challenges \
  -H "Content-Type: application/json" \
  -d '{"title":"Test","description":"Test challenge"}'
```

## **🚨 Troubleshooting**

### **Common Issues:**

#### **1. Startup Script Not Executing**
```bash
# Check Azure logs: App Service → Logs → Log stream
# Verify startup command: ./startup.sh
# Ensure script has execute permissions
```

#### **2. Port Conflicts**
```bash
# Check if ports are already in use
# Verify BACKEND_PORT and FRONTEND_PORT environment variables
# Ensure no other services are running on these ports
```

#### **3. Service Not Starting**
```bash
# Check Python version compatibility
# Verify requirements.txt exists
# Check Node.js version compatibility
# Review startup logs for errors
```

#### **4. Frontend Build Failures**
```bash
# Check package.json dependencies
# Verify Node.js version (18+)
# Check for build errors in logs
```

## **📈 Scaling & Performance**

### **Auto-scaling Rules**
- **CPU Usage**: Scale out at 70%, scale in at 30%
- **Memory Usage**: Scale out at 80%, scale in at 40%
- **Response Time**: Scale out if > 2 seconds

### **Performance Optimization**
- **Connection Pooling**: Database connections reused
- **Async Processing**: Non-blocking I/O operations
- **Caching**: Built-in Azure caching
- **CDN**: Static assets served globally

## **🔒 Security Best Practices**

### **1. Environment Variables**
- ✅ Never commit `.env` files to Git
- ✅ Use Azure Key Vault for sensitive data
- ✅ Rotate API keys regularly

### **2. Network Security**
- ✅ HTTPS enforcement
- ✅ CORS restrictions
- ✅ Rate limiting
- ✅ Input validation

### **3. Service Security**
- ✅ Process isolation
- ✅ Resource limits
- ✅ Health monitoring
- ✅ Automatic restarts

## **🎯 Success Metrics**

### **Deployment Success Indicators:**
- ✅ Both services start successfully
- ✅ Health endpoints return "healthy"
- ✅ Database connection successful
- ✅ Frontend loads without errors
- ✅ API endpoints accessible

### **Performance Targets:**
- **Response Time**: < 200ms for API calls
- **Uptime**: > 99.9%
- **Error Rate**: < 0.1%
- **Service Restart**: < 5 seconds

## **📞 Support & Resources**

### **Azure Documentation:**
- [App Service Python](https://docs.microsoft.com/en-us/azure/app-service/configure-language-python)
- [Custom Startup](https://docs.microsoft.com/en-us/azure/app-service/configure-language-python#custom-startup-file)
- [Environment Variables](https://docs.microsoft.com/en-us/azure/app-service/configure-common)

### **CodeCraft Resources:**
- **Startup Script**: `startup.sh` (Linux) / `startup.bat` (Windows)
- **Configuration**: `azure-app.yaml`
- **Health Monitoring**: Built-in health endpoints

---

## **🏁 Ready for Production!**

Your CodeCraft monorepo is now ready for Azure deployment as a single resource. The key benefits:

1. **Simplified Deployment**: One service, one deployment
2. **Cost Effective**: Single resource pricing
3. **Easy Management**: Unified monitoring and scaling
4. **Process Monitoring**: Automatic health checks and restarts
5. **Production Ready**: Built-in Azure features

**Next Steps:**
1. Deploy to Azure using this guide
2. Test both services
3. Monitor performance
4. Scale as needed

**Good luck with your deployment! 🚀** 