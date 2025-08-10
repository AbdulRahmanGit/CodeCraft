# CodeCraft Platform Setup Guide

## 🚀 Overview

CodeCraft is a modern coding education platform built with Next.js 14, FastAPI, and Supabase. This guide will help you set up the development environment and configure all necessary services.

## 📋 Prerequisites

- **Node.js** 18+ and **npm** 9+
- **Python** 3.8+ and **pip**
- **Git** for version control
- **Code Editor** (VS Code recommended)

## 🛠️ Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd CodeCraft
```

### 2. Install Frontend Dependencies

```bash
npm install
```

### 3. Install Backend Dependencies

```bash
cd backend
pip install -r requirements.txt
cd ..
```

## 🔧 Environment Configuration

Create a `.env.local` file in the root directory with the following variables:

### 🔐 Authentication & Security

```env
# JWT Secret (Generate a secure random string)
JWT_SECRET=your-super-secure-jwt-secret-key-here

# Session Secret (Generate a secure random string)
NEXTAUTH_SECRET=your-super-secure-session-secret-key-here
```

**How to generate secure secrets:**
```bash
# Generate JWT Secret
openssl rand -base64 32

# Or use Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### 🗄️ Database (Supabase)

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
```

**How to get Supabase credentials:**

1. **Create Supabase Account:**
   - Go to [supabase.com](https://supabase.com)
   - Sign up and create a new project

2. **Get Project URL:**
   - In your Supabase dashboard, go to Settings → API
   - Copy the "Project URL" (format: `https://your-project-id.supabase.co`)

3. **Get API Keys:**
   - In Settings → API, find:
     - **anon public**: Use this for `NEXT_PUBLIC_SUPABASE_ANON_KEY`
     - **service_role secret**: Use this for `SUPABASE_SERVICE_ROLE_KEY`

4. **Database Setup:**
   - Run the SQL commands from `database/schema.sql` in your Supabase SQL Editor

### 📧 Email Service (Gmail with App Password)

```env
# Email Configuration (Gmail with App Password)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=your-email@gmail.com
```

**How to set up Gmail App Password:**

1. **Enable 2-Factor Authentication:**
   - Go to [myaccount.google.com](https://myaccount.google.com)
   - Security → 2-Step Verification → Turn it on

2. **Generate App Password:**
   - Go to Security → App passwords
   - Select "Mail" and "Other (Custom name)"
   - Name it "CodeCraft Platform"
   - Copy the 16-character password

3. **Use App Password:**
   - Use your Gmail address for `EMAIL_USER`
   - Use the generated app password for `EMAIL_PASSWORD`

**Alternative Email Services:**
- **Outlook/Hotmail:** Use `smtp-mail.outlook.com` port 587
- **Yahoo:** Use `smtp.mail.yahoo.com` port 587
- **Custom SMTP:** Use your provider's SMTP settings

### ⚡ Code Execution (Judge0)

```env
# Judge0 Configuration
JUDGE0_API_KEY=your-judge0-api-key
JUDGE0_URL=https://judge0-ce.p.rapidapi.com
```

**How to get Judge0 API Key:**

1. **Sign up for RapidAPI:**
   - Go to [rapidapi.com](https://rapidapi.com)
   - Create an account

2. **Subscribe to Judge0:**
   - Search for "Judge0 CE" in RapidAPI
   - Subscribe to the BASIC plan (free tier: 100 submissions/day)

3. **Get API Key:**
   - Copy your RapidAPI key from your dashboard
   - Use it as `JUDGE0_API_KEY`

**Alternative Code Execution Options:**
- **Local Judge0:** Set `JUDGE0_URL=http://localhost:2358` (requires Docker)
- **Other Services:** Piston, CodeX, or custom execution environment

### 🔒 Backend Configuration

```env
# Backend Settings
BACKEND_HOST=127.0.0.1
BACKEND_PORT=8000
CORS_ORIGIN=http://localhost:3000
```

## 🚀 Running the Application

### 1. Start the Backend

```bash
cd backend
python main.py
```

The backend will start on `http://127.0.0.1:8000`

### 2. Start the Frontend

```bash
npm run dev
```

The frontend will start on `http://localhost:3000`

### 3. Verify Setup

1. **Backend Health Check:**
   ```bash
   curl http://127.0.0.1:8000/health
   ```

2. **Frontend Access:**
   - Open `http://localhost:3000`
   - You should see the login page

## 🧪 Testing the Setup

### Test Email Service

1. Go to the login page
2. Enter your email address
3. Check if you receive the OTP email

### Test Code Execution

1. Login to the platform
2. Go to the Code Editor
3. Write a simple Python program:
   ```python
   print("Hello, World!")
   ```
4. Click Run to test execution

### Test Database

1. Create a new account
2. Check if user data is saved in Supabase
3. Verify session persistence

## 🔧 Troubleshooting

### Common Issues

**1. Email Not Sending:**
- Verify Gmail app password is correct
- Check if 2FA is enabled
- Ensure `EMAIL_FROM` matches `EMAIL_USER`

**2. Judge0 Quota Exceeded:**
- Check your RapidAPI usage
- Wait for daily reset or upgrade plan
- Consider using local Judge0 instance

**3. Database Connection Issues:**
- Verify Supabase URL and keys
- Check if database schema is created
- Ensure network connectivity

**4. JWT Token Issues:**
- Verify `JWT_SECRET` is set
- Check token expiration settings
- Clear browser cookies if needed

### Debug Commands

```bash
# Check backend health
curl http://127.0.0.1:8000/health

# Test Judge0 directly
curl -X POST http://127.0.0.1:8000/execute \
  -H "Content-Type: application/json" \
  -d '{"code":"print(\"test\")","language":"python","test_cases":[]}'

# Check environment variables
python -c "import os; print([k for k in os.environ.keys() if 'JUDGE0' in k or 'EMAIL' in k or 'SUPABASE' in k])"
```

## 📚 Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [Supabase Documentation](https://supabase.com/docs)
- [Judge0 Documentation](https://judge0.com/docs)
- [Gmail App Passwords](https://support.google.com/accounts/answer/185833)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

**Need Help?** Create an issue in the repository or contact the development team. 