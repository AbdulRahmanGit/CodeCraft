# Supabase Setup Guide

## Step 1: Create Supabase Account
1. Go to [supabase.com](https://supabase.com)
2. Sign up with GitHub or email
3. Create a new project

## Step 2: Get Your Credentials
1. In your Supabase dashboard, go to Settings → API
2. Copy your:
   - **Project URL** (looks like: `https://your-project.supabase.co`)
   - **Anon Key** (starts with `eyJ...`)

## Step 3: Set Environment Variables
Create a `.env.local` file in your project root with:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
NEXT_PUBLIC_API_URL=http://localhost:8000
RESEND_API_KEY=your_resend_api_key_here
JWT_SECRET=your_jwt_secret_here
NODE_ENV=development
```

## Step 4: Run Database Schema
1. In Supabase dashboard, go to SQL Editor
2. Copy and paste the contents of `database/schema.sql`
3. Click "Run" to execute the schema

## Step 5: Test the Setup
1. Restart your development server: `npm run dev`
2. Run the test script: `node test-current-features.js`
3. All APIs should now work with real data

## Step 6: Verify Tables
In Supabase dashboard, go to Table Editor to see:
- `users` - User accounts
- `challenges` - Coding challenges
- `submissions` - Code submissions
- `user_progress` - Progress tracking

## Troubleshooting
- If OTP API fails, check your Supabase credentials
- If tables don't exist, run the schema again
- Check browser console for any CORS errors 