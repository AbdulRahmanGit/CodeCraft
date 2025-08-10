-- CodeCraft Supabase Database Schema
-- Run this in your Supabase SQL editor

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255),
  role VARCHAR(50) DEFAULT 'student',
  domain_preference VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_login TIMESTAMP WITH TIME ZONE,
  verified BOOLEAN DEFAULT FALSE
);

-- OTP codes table for authentication
CREATE TABLE IF NOT EXISTS otp_codes (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  otp VARCHAR(6) NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  used BOOLEAN DEFAULT FALSE
);

-- Challenges table
CREATE TABLE IF NOT EXISTS challenges (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  domain VARCHAR(50) NOT NULL,
  difficulty VARCHAR(20),
  instructions TEXT[],
  starter_code TEXT,
  test_cases JSONB,
  expected_output TEXT,
  time_limit INTEGER DEFAULT 300,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Submissions table
CREATE TABLE IF NOT EXISTS submissions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  challenge_id INTEGER REFERENCES challenges(id),
  code TEXT NOT NULL,
  language VARCHAR(20),
  status VARCHAR(20) DEFAULT 'pending',
  score INTEGER,
  execution_time INTEGER,
  memory_used INTEGER,
  output TEXT,
  error_message TEXT,
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User progress table
CREATE TABLE IF NOT EXISTS user_progress (
  user_id INTEGER REFERENCES users(id),
  challenge_id INTEGER REFERENCES challenges(id),
  completed BOOLEAN DEFAULT FALSE,
  attempts INTEGER DEFAULT 0,
  best_score INTEGER,
  completed_at TIMESTAMP WITH TIME ZONE,
  PRIMARY KEY (user_id, challenge_id)
);

-- Sessions table for real-time collaboration
CREATE TABLE IF NOT EXISTS collaboration_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255),
  challenge_id INTEGER REFERENCES challenges(id),
  created_by INTEGER REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  active BOOLEAN DEFAULT TRUE
);

-- Session participants
CREATE TABLE IF NOT EXISTS session_participants (
  session_id UUID REFERENCES collaboration_sessions(id),
  user_id INTEGER REFERENCES users(id),
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  PRIMARY KEY (session_id, user_id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_otp_codes_email ON otp_codes(email);
CREATE INDEX IF NOT EXISTS idx_otp_codes_expires ON otp_codes(expires_at);
CREATE INDEX IF NOT EXISTS idx_challenges_domain ON challenges(domain);
CREATE INDEX IF NOT EXISTS idx_challenges_difficulty ON challenges(difficulty);
CREATE INDEX IF NOT EXISTS idx_submissions_user_id ON submissions(user_id);
CREATE INDEX IF NOT EXISTS idx_submissions_challenge_id ON submissions(challenge_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_user_id ON user_progress(user_id);

-- Row Level Security (RLS) policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE otp_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE collaboration_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_participants ENABLE ROW LEVEL SECURITY;

-- Users can read their own data
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT USING (auth.uid()::text = id::text);

-- Users can update their own data
CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (auth.uid()::text = id::text);

-- Anyone can create OTP codes
CREATE POLICY "Anyone can create OTP codes" ON otp_codes
  FOR INSERT WITH CHECK (true);

-- Users can read their own OTP codes
CREATE POLICY "Users can read own OTP codes" ON otp_codes
  FOR SELECT USING (email = auth.jwt() ->> 'email');

-- Anyone can read challenges
CREATE POLICY "Anyone can read challenges" ON challenges
  FOR SELECT USING (true);

-- Users can create submissions
CREATE POLICY "Users can create submissions" ON submissions
  FOR INSERT WITH CHECK (auth.uid()::text = user_id::text);

-- Users can read their own submissions
CREATE POLICY "Users can read own submissions" ON submissions
  FOR SELECT USING (auth.uid()::text = user_id::text);

-- Users can read their own progress
CREATE POLICY "Users can read own progress" ON user_progress
  FOR SELECT USING (auth.uid()::text = user_id::text);

-- Users can update their own progress
CREATE POLICY "Users can update own progress" ON user_progress
  FOR UPDATE USING (auth.uid()::text = user_id::text);

-- Users can create collaboration sessions
CREATE POLICY "Users can create sessions" ON collaboration_sessions
  FOR INSERT WITH CHECK (auth.uid()::text = created_by::text);

-- Users can read active sessions
CREATE POLICY "Users can read active sessions" ON collaboration_sessions
  FOR SELECT USING (active = true);

-- Users can join sessions
CREATE POLICY "Users can join sessions" ON session_participants
  FOR INSERT WITH CHECK (auth.uid()::text = user_id::text);

-- Users can read session participants
CREATE POLICY "Users can read session participants" ON session_participants
  FOR SELECT USING (true);

-- Insert sample data
INSERT INTO challenges (title, description, domain, difficulty, instructions, starter_code, test_cases, expected_output, time_limit) VALUES
(
  'Basic Unit Test',
  'Write a unit test for a simple function',
  'qea',
  'easy',
  ARRAY['Create a test function', 'Assert expected output'],
  'def add(a, b):\n    return a + b\n\ndef test_add():\n    # Your test here\n    pass',
  '[{"input": [2, 3], "expected": 5}]',
  'All tests passed',
  300
),
(
  'Web Element Locators',
  'Practice finding elements using different locator strategies in Selenium WebDriver',
  'qea',
  'medium',
  ARRAY['Use different locator strategies (ID, Class, XPath, CSS)', 'Create reusable element locators'],
  '// Write your locator code here\nclass LoginPage {\n  // Define locators for username, password, and login button\n}',
  '[{"input": "id=username", "expected": "found"}]',
  'All elements should be located successfully',
  600
),
(
  'Todo App Frontend',
  'Build a simple todo application using React',
  'fullstack',
  'easy',
  ARRAY['Create a React component for todo list', 'Implement add new todo functionality'],
  '// Write your React component here\nfunction TodoApp() {\n  // State management\n  // Add todo function\n}',
  '[{"input": "Buy groceries", "expected": "todo added"}]',
  'Todo app should work with all CRUD operations',
  600
);

-- Create a function to clean up expired OTP codes
CREATE OR REPLACE FUNCTION cleanup_expired_otp()
RETURNS void AS $$
BEGIN
  DELETE FROM otp_codes WHERE expires_at < NOW();
END;
$$ LANGUAGE plpgsql;

-- Create a cron job to clean up expired OTP codes (runs every hour)
SELECT cron.schedule('cleanup-expired-otp', '0 * * * *', 'SELECT cleanup_expired_otp();'); 