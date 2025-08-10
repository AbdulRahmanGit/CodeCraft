# 🚀 Azure Deployment Guide for CodeCraft Backend

## **Overview**
This guide will help you deploy the CodeCraft backend to Azure App Service, ensuring it works properly with Supabase and Judge0 in production.

## **✅ What Will Work on Azure (vs Corporate Restrictions)**

### **🔓 Network Access:**
- **Full Internet Access**: No corporate firewall restrictions
- **DNS Resolution**: Can resolve all external hostnames
- **SSL Verification**: Proper certificate validation
- **Database Connections**: Direct access to Supabase PostgreSQL
- **API Integration**: Full Judge0 API access

### **🚀 Performance Benefits:**
- **Global CDN**: Azure's worldwide content delivery
- **Auto-scaling**: Handles traffic spikes automatically
- **Load Balancing**: Distributes requests across instances
- **Monitoring**: Built-in Azure monitoring and logging

## **📋 Pre-Deployment Checklist**

### **1. Environment Variables Setup**
```bash
# Copy the production template
cp env.production.template .env

# Update with your actual values
ENVIRONMENT=production
SUPABASE_DB_URL=postgresql://postgres:password@db.project.supabase.co:5432/postgres
JUDGE0_API_KEY=your_rapidapi_key
FRONTEND_URL=https://your-domain.vercel.app
```

### **2. Required Services**
- ✅ **Supabase Project**: PostgreSQL database ready
- ✅ **RapidAPI Account**: Judge0 API access
- ✅ **GitHub Repository**: Code pushed and ready
- ✅ **Azure Account**: Active subscription

## **🚀 Deployment Steps**

### **Step 1: Prepare Your Code**
```bash
# Ensure all changes are committed
git add .
git commit -m "Production ready for Azure deployment"
git push origin main
```

### **Step 2: Create Azure App Service**
1. **Azure Portal** → **App Services** → **Create**
2. **Resource Group**: Create new or use existing
3. **Name**: `codecraft-backend`
4. **Runtime Stack**: **Python 3.11**
5. **Operating System**: **Linux**
6. **Region**: Choose closest to your users
7. **Pricing Plan**: **Basic B1** (or higher for production)

### **Step 3: Configure Environment Variables**
In Azure App Service → **Configuration** → **Application settings**:

```env
# Core Configuration
ENVIRONMENT=production
API_HOST=0.0.0.0
API_PORT=8000
WORKERS=2

# Database
SUPABASE_DB_URL=postgresql://postgres:password@db.project.supabase.co:5432/postgres
DATABASE_URL=postgresql://postgres:password@db.project.supabase.co:5432/postgres

# Judge0 API
JUDGE0_API_KEY=your_rapidapi_key
JUDGE0_URL=https://judge0-ce.p.rapidapi.com

# Frontend URLs
FRONTEND_URL=https://your-domain.vercel.app
AZURE_FRONTEND_URL=https://your-azure-frontend.azurewebsites.net

# Security
JWT_SECRET=your_very_long_random_secret
JWT_ALGORITHM=HS256
JWT_EXPIRATION_HOURS=24

# Logging
LOG_LEVEL=warning
ENABLE_FILE_LOGGING=true
```

### **Step 4: Configure Startup Command**
In Azure App Service → **Configuration** → **General settings**:

**Startup Command:**
```bash
python start.py
```

### **Step 5: Deploy from GitHub**
1. **Deployment Center** → **GitHub**
2. **Connect** your repository
3. **Branch**: `main`
4. **Build Provider**: **App Service Build Service**
5. **Deploy**

## **🔧 Production Configuration**

### **1. CORS Configuration**
The backend automatically configures CORS based on environment:
- **Development**: Allows localhost
- **Production**: Only allows specified frontend domains

### **2. Database Connection**
- **SSL Required**: Automatically enforced for Supabase
- **Connection Pooling**: Optimized for production
- **Error Handling**: Graceful fallbacks

### **3. Judge0 Integration**
- **API Key Validation**: Required for production
- **Timeout Handling**: 30-second execution limits
- **Fallback Support**: Free executor as backup

### **4. Security Features**
- **JWT Authentication**: Production-ready tokens
- **Rate Limiting**: Basic protection against abuse
- **Input Validation**: Comprehensive request validation
- **Error Logging**: Secure error reporting

## **📊 Monitoring & Health Checks**

### **Health Endpoint**
```bash
GET https://your-app.azurewebsites.net/health
```

**Response:**
```json
{
  "status": "healthy",
  "environment": "production",
  "services": {
    "api": "healthy",
    "database": "healthy",
    "email": "configured",
    "judge0_executor": "healthy",
    "free_executor": "healthy"
  },
  "timestamp": "2025-08-10T16:48:36.046658"
}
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
curl https://your-app.azurewebsites.net/health

# API endpoints
curl https://your-app.azurewebsites.net/api/challenges
```

### **2. Database Connection**
```bash
# Test database connectivity
curl -X POST https://your-app.azurewebsites.net/api/challenges \
  -H "Content-Type: application/json" \
  -d '{"title":"Test","description":"Test challenge"}'
```

### **3. Judge0 Integration**
```bash
# Test code execution
curl -X POST https://your-app.azurewebsites.net/execute \
  -H "Content-Type: application/json" \
  -d '{"code":"print(\"Hello World\")","language":"python"}'
```

## **🚨 Troubleshooting**

### **Common Issues:**

#### **1. Database Connection Failed**
```bash
# Check environment variables
# Verify Supabase connection string
# Ensure SSL mode is enabled
```

#### **2. Judge0 API Errors**
```bash
# Verify JUDGE0_API_KEY is set
# Check RapidAPI subscription status
# Ensure JUDGE0_URL is correct
```

#### **3. CORS Errors**
```bash
# Verify FRONTEND_URL is set correctly
# Check browser console for blocked requests
# Ensure environment is set to "production"
```

#### **4. Startup Failures**
```bash
# Check Azure logs: App Service → Logs → Log stream
# Verify startup command: python start.py
# Check Python version compatibility
```

## **📈 Scaling & Performance**

### **Auto-scaling Rules**
- **CPU Usage**: Scale out at 70%, scale in at 30%
- **Memory Usage**: Scale out at 80%, scale in at 40%
- **Response Time**: Scale out if > 2 seconds

### **Performance Optimization**
- **Connection Pooling**: Database connections reused
- **Async Processing**: Non-blocking I/O operations
- **Caching**: Redis integration for session storage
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

### **3. Database Security**
- ✅ SSL connections only
- ✅ Connection pooling
- ✅ Prepared statements
- ✅ Regular backups

## **🎯 Success Metrics**

### **Deployment Success Indicators:**
- ✅ Health endpoint returns "healthy"
- ✅ Database connection successful
- ✅ Judge0 API responding
- ✅ CORS working for frontend
- ✅ All endpoints accessible

### **Performance Targets:**
- **Response Time**: < 200ms for API calls
- **Uptime**: > 99.9%
- **Error Rate**: < 0.1%
- **Database**: < 100ms query time

## **📞 Support & Resources**

### **Azure Documentation:**
- [App Service Python](https://docs.microsoft.com/en-us/azure/app-service/configure-language-python)
- [Environment Variables](https://docs.microsoft.com/en-us/azure/app-service/configure-common)
- [Custom Startup](https://docs.microsoft.com/en-us/azure/app-service/configure-language-python#custom-startup-file)

### **CodeCraft Resources:**
- **Backend Logs**: Azure App Service → Logs
- **Health Monitoring**: `/health` endpoint
- **Error Tracking**: Application Insights

---

## **🏁 Ready for Production!**

Your CodeCraft backend is now production-ready for Azure deployment. The key benefits:

1. **Full Network Access**: No corporate restrictions
2. **Supabase Integration**: Direct database connectivity
3. **Judge0 API**: Cloud code execution
4. **Auto-scaling**: Handles traffic automatically
5. **Global CDN**: Fast worldwide access
6. **Built-in Monitoring**: Azure's comprehensive tools

**Next Steps:**
1. Deploy to Azure using this guide
2. Test all endpoints
3. Connect your frontend
4. Monitor performance
5. Scale as needed

**Good luck with your deployment! 🚀** 