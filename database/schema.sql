-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255),
  role VARCHAR(50) DEFAULT 'student' CHECK (role IN ('student', 'mentor', 'admin')),
  domain_preference VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_login TIMESTAMP WITH TIME ZONE,
  verified BOOLEAN DEFAULT FALSE
);

-- Challenges table
CREATE TABLE challenges (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  domain VARCHAR(50) NOT NULL CHECK (domain IN ('qea', 'fullstack', 'cloud', 'security', 'devops')),
  difficulty VARCHAR(20) CHECK (difficulty IN ('easy', 'medium', 'hard')),
  instructions TEXT[],
  starter_code TEXT,
  test_cases JSONB,
  expected_output TEXT,
  time_limit INTEGER DEFAULT 300,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  active BOOLEAN DEFAULT TRUE
);

-- Submissions table
CREATE TABLE submissions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  challenge_id INTEGER REFERENCES challenges(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  language VARCHAR(20),
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'completed', 'failed')),
  score INTEGER,
  execution_time INTEGER,
  memory_used INTEGER,
  output TEXT,
  error_message TEXT,
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User progress table
CREATE TABLE user_progress (
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  challenge_id INTEGER REFERENCES challenges(id) ON DELETE CASCADE,
  completed BOOLEAN DEFAULT FALSE,
  attempts INTEGER DEFAULT 0,
  best_score INTEGER,
  completed_at TIMESTAMP WITH TIME ZONE,
  PRIMARY KEY (user_id, challenge_id)
);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_challenges_domain ON challenges(domain);
CREATE INDEX idx_submissions_user_id ON submissions(user_id);
CREATE INDEX idx_submissions_challenge_id ON submissions(challenge_id);
CREATE INDEX idx_user_progress_user_id ON user_progress(user_id);

-- Insert sample challenges for QEA
INSERT INTO challenges (title, description, domain, difficulty, instructions, starter_code, test_cases, expected_output) VALUES
(
  'Basic Unit Testing',
  'Write unit tests for a simple calculator function. The function should handle addition, subtraction, multiplication, and division operations.',
  'qea',
  'easy',
  ARRAY[
    'Create a test file for the calculator function',
    'Write test cases for all four operations',
    'Include edge cases like division by zero',
    'Ensure 100% test coverage'
  ],
  '// Write your test code here
function testCalculator() {
  // Test addition
  // Test subtraction  
  // Test multiplication
  // Test division
  // Test division by zero
}',
  '{"test_cases": [{"input": "2+2", "expected": "4"}, {"input": "10/2", "expected": "5"}]}',
  'All tests should pass with 100% coverage'
),
(
  'Web Element Locators',
  'Practice finding elements using different locator strategies in Selenium WebDriver.',
  'qea',
  'medium',
  ARRAY[
    'Use different locator strategies (ID, Class, XPath, CSS)',
    'Create reusable element locators',
    'Handle dynamic elements',
    'Implement Page Object Model'
  ],
  '// Write your locator code here
class LoginPage {
  // Define locators for username, password, and login button
}',
  '{"test_cases": [{"locator": "id=username", "expected": "found"}, {"locator": "xpath=//button", "expected": "found"}]}',
  'All elements should be located successfully'
);

-- Insert sample challenges for Full Stack
INSERT INTO challenges (title, description, domain, difficulty, instructions, starter_code, test_cases, expected_output) VALUES
(
  'Todo App Frontend',
  'Build a simple todo application using React with add, delete, and mark as complete functionality.',
  'fullstack',
  'easy',
  ARRAY[
    'Create a React component for todo list',
    'Implement add new todo functionality',
    'Add delete todo feature',
    'Include mark as complete toggle'
  ],
  '// Write your React component here
function TodoApp() {
  // State management
  // Add todo function
  // Delete todo function
  // Toggle complete function
}',
  '{"test_cases": [{"action": "add", "input": "Buy groceries", "expected": "todo added"}, {"action": "delete", "input": "1", "expected": "todo deleted"}]}',
  'Todo app should work with all CRUD operations'
),
(
  'REST API Development',
  'Create a REST API with Node.js and Express for a simple blog system.',
  'fullstack',
  'medium',
  ARRAY[
    'Set up Express server',
    'Create CRUD endpoints for posts',
    'Add input validation',
    'Implement error handling'
  ],
  '// Write your Express API here
const express = require("express");
const app = express();

// Define your routes here
// GET /posts
// POST /posts
// PUT /posts/:id
// DELETE /posts/:id',
  '{"test_cases": [{"endpoint": "GET /posts", "expected": "200"}, {"endpoint": "POST /posts", "expected": "201"}]}',
  'API should handle all CRUD operations successfully'
); 