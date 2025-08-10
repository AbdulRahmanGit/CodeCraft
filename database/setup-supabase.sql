-- CodeCraft Database Schema for Supabase
-- Run this in your Supabase SQL Editor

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

-- OTP codes table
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

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_otp_codes_email ON otp_codes(email);
CREATE INDEX IF NOT EXISTS idx_otp_codes_expires ON otp_codes(expires_at);
CREATE INDEX IF NOT EXISTS idx_challenges_domain ON challenges(domain);
CREATE INDEX IF NOT EXISTS idx_submissions_user_id ON submissions(user_id);
CREATE INDEX IF NOT EXISTS idx_submissions_challenge_id ON submissions(challenge_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_user_id ON user_progress(user_id);

-- Insert sample challenges
INSERT INTO challenges (title, description, domain, difficulty, instructions, starter_code, test_cases, expected_output) VALUES
(
  'Basic Unit Test',
  'Write a unit test for a simple function',
  'qea',
  'easy',
  ARRAY['Create a test function', 'Assert expected output'],
  'def add(a, b):
    return a + b

def test_add():
    # Your test here
    pass',
  '[{"input": [2, 3], "expected": 5}]',
  'All tests passed'
),
(
  'Web Element Locators',
  'Practice finding elements using different locator strategies in Selenium WebDriver',
  'qea',
  'medium',
  ARRAY['Use different locator strategies (ID, Class, XPath, CSS)', 'Create reusable element locators'],
  '// Write your locator code here
class LoginPage {
  // Define locators for username, password, and login button
}',
  '[{"input": "id=username", "expected": "found"}]',
  'All elements should be located successfully'
),
(
  'API Testing with Postman',
  'Test REST API endpoints using Postman',
  'qea',
  'hard',
  ARRAY['Create Postman collection', 'Write test scripts', 'Validate responses'],
  '// Postman test script
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});',
  '[{"input": "GET /api/users", "expected": "200"}]',
  'All API tests should pass'
),
(
  'Todo App Frontend',
  'Build a simple todo application using React',
  'fullstack',
  'easy',
  ARRAY['Create a React component for todo list', 'Implement add new todo functionality'],
  '// Write your React component here
function TodoApp() {
  // State management
  // Add todo function
}',
  '[{"input": "Buy groceries", "expected": "todo added"}]',
  'Todo app should work with all CRUD operations'
),
(
  'REST API Development',
  'Create a REST API with Node.js and Express',
  'fullstack',
  'medium',
  ARRAY['Set up Express server', 'Create CRUD endpoints for posts'],
  'const express = require("express");
const app = express();

// Define your routes here
// GET /posts
// POST /posts',
  '[{"input": "GET /posts", "expected": "200"}]',
  'API should handle all CRUD operations successfully'
),
(
  'Database Integration',
  'Integrate PostgreSQL database with your application',
  'fullstack',
  'hard',
  ARRAY['Set up database connection', 'Create migrations', 'Implement ORM'],
  '// Database connection
const { Pool } = require("pg");
const pool = new Pool({
  // Your connection config
});',
  '[{"input": "SELECT * FROM users", "expected": "data returned"}]',
  'Database operations should work correctly'
);

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated; 