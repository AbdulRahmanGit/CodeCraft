# 🔧 Judge0 Setup Fix - Step by Step

## **🚨 Problem Identified**
Judge0 is failing because the API key is not configured. The error shows:
```json
{
  "execution_id": "exec_1754198125",
  "status": "error",
  "output": "",
  "error": "",
  "execution_time": 0.000124,
  "memory_used": 0,
  "test_results": []
}
```

## **✅ Solution Steps**

### **Step 1: Get Free Judge0 API Key**
1. Go to [RapidAPI Judge0](https://rapidapi.com/judge0-official/api/judge0-ce/)
2. Click "Subscribe to Test"
3. Choose **FREE** plan (100 requests/day)
4. Copy your API key

### **Step 2: Create Environment Files**

**Create `backend/.env`** (in backend folder):
```env
# Judge0 Configuration
JUDGE0_API_KEY=your_actual_judge0_api_key_here
JUDGE0_URL=https://judge0-ce.p.rapidapi.com

# Server Configuration
HOST=0.0.0.0
PORT=8000
DEBUG=true
```

**Create `.env.local`** (in root folder):
```env
# Judge0 Configuration
NEXT_PUBLIC_JUDGE0_API_KEY=your_actual_judge0_api_key_here
NEXT_PUBLIC_JUDGE0_URL=https://judge0-ce.p.rapidapi.com

# Other configurations...
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
NEXT_PUBLIC_API_URL=http://localhost:8000
RESEND_API_KEY=your_resend_api_key_here
JWT_SECRET=Anas@Cognizant
NODE_ENV=development
```

### **Step 3: Test Configuration**

Run the test script:
```bash
node test-judge0-quick.js
```

Expected output:
```
🧪 Quick Judge0 Test

✅ API Key found, testing Judge0...
✅ Languages API working
✅ Code submission successful
✅ Code execution successful!
📤 Output: Hello Judge0!
⏱️  Time: 0.002 seconds
💾 Memory: 1024 KB
```

### **Step 4: Restart Development Server**

After creating the environment files:
```bash
# Stop current server (Ctrl+C)
# Then restart
npm run dev
```

### **Step 5: Test in Application**

1. Go to your code editor page
2. Try executing Python code:
```python
print("Hello World!")
```

Expected result:
```json
{
  "execution_id": "judge0_20241201_123456",
  "status": "completed",
  "output": "Hello World!",
  "error": null,
  "execution_time": 2.5,
  "memory_used": 1024,
  "test_results": []
}
```

## **🔍 Troubleshooting**

### **If API Key Error Persists:**
1. Check that `.env.local` and `backend/.env` exist
2. Verify API key is correct (no extra spaces)
3. Restart development server
4. Check browser console for errors

### **If Rate Limit Error:**
- Free plan allows 100 requests/day
- Wait for reset or upgrade plan

### **If Network Error:**
- Check internet connection
- Verify RapidAPI service status

## **🎯 What Was Fixed**

1. **Environment Variables**: Added proper Judge0 API key configuration
2. **Error Handling**: Improved error messages to show specific issues
3. **Testing**: Added quick test script to verify setup
4. **Documentation**: Clear step-by-step setup instructions

## **🚀 Next Steps**

After Judge0 is working:
1. Test different programming languages
2. Implement test case validation
3. Add progress tracking
4. Deploy to production

---

**Need Help?** Check the console logs for specific error messages after following these steps. 