from typing import List, Optional
from models.challenge import Challenge, TestCase
from datetime import datetime
from database.database import USE_SUPABASE_HTTP

if USE_SUPABASE_HTTP:
    from database.supabase_rest import supabase_get, supabase_post

class ChallengeService:
    def __init__(self):
        if USE_SUPABASE_HTTP:
            self.table = "challenges"
        else:
            # In-memory storage for challenges
            self.challenges = {
                # QEA Track Challenges
                1: Challenge(
                    id=1,
                    title="Unit Testing Basics",
                    description="Create a simple test runner that can validate basic JavaScript functions.",
                    domain="qea",
                    difficulty="easy",
                    instructions=[
                        "Create a TestRunner class with pass/fail tracking",
                        "Implement assertEqual and assertTrue methods",
                        "Add test case descriptions for better reporting",
                        "Run tests and show a summary of results"
                    ],
                    starter_code="""class TestRunner {
  constructor() {
    this.passed = 0;
    this.failed = 0;
    this.results = [];
  }
  
  assertEqual(actual, expected, message = "") {
    // Add your code here
    // Should increment this.passed or this.failed
    // Should add result to this.results
  }
  
  assertTrue(condition, message = "") {
    // Add your code here
    // Should increment this.passed or this.failed
    // Should add result to this.results
  }
  
  runTests() {
    // Add your code here
    // Should return a summary of test results
  }
}

// Example functions to test
function add(a, b) { return a + b; }
function isEven(n) { return n % 2 === 0; }

// Write your tests here
const runner = new TestRunner();

// Test the add function
runner.assertEqual(add(2, 3), 5, "2 + 3 equals 5");
runner.assertEqual(add(-1, 1), 0, "Adding opposites gives zero");

// Test the isEven function
runner.assertTrue(isEven(2), "2 is even");
runner.assertTrue(!isEven(3), "3 is not even");

// Run all tests
runner.runTests();""",
                    test_cases=[
                        TestCase(
                            input="add(2, 3)",
                            expected="✅ PASS: 2 + 3 equals 5",
                            description="Basic addition test"
                        ),
                        TestCase(
                            input="isEven(2)",
                            expected="✅ PASS: 2 is even",
                            description="Even number test"
                        )
                    ],
                    expected_output="Test Results: 4 passed, 0 failed",
                    tags=["testing", "javascript", "basics"],
                    hints=[
                        "Use if-else statements for assertions",
                        "Store test results in an array for reporting",
                        "Include descriptive messages in test output"
                    ]
                ),
                2: Challenge(
                    id=2,
                    title="API Testing Framework",
                    description="Build a simple API testing framework that can validate HTTP responses.",
                    domain="qea",
                    difficulty="easy",
                    instructions=[
                        "Create an APITester class for HTTP requests",
                        "Add methods to validate response status and body",
                        "Implement basic request mocking",
                        "Create a test suite with multiple cases"
                    ],
                    starter_code="""class APITester {
  constructor(baseUrl = 'https://api.example.com') {
    this.baseUrl = baseUrl;
    this.tests = [];
  }
  
  async testEndpoint(method, path, expectedStatus, expectedData = null) {
    // Add your code here
    // Should make a request and validate response
    // Should store test results
  }
  
  mockResponse(status, data) {
    // Add your code here
    // Should return a mock response object
  }
  
  validateResponse(response, expectedStatus, expectedData) {
    // Add your code here
    // Should validate status and data
  }
  
  async runTests() {
    // Add your code here
    // Should run all tests and report results
  }
}

// Create test suite
const apiTester = new APITester('https://jsonplaceholder.typicode.com');

// Add test cases
await apiTester.testEndpoint(
  'GET',
  '/posts/1',
  200,
  { userId: 1, id: 1, title: 'Test Post' }
);

await apiTester.testEndpoint(
  'POST',
  '/posts',
  201,
  { id: 101, title: 'New Post' }
);

// Run all tests
await apiTester.runTests();""",
                    test_cases=[
                        TestCase(
                            input="GET /posts/1",
                            expected="✅ PASS: Status 200, Data matches expected",
                            description="GET request test"
                        ),
                        TestCase(
                            input="POST /posts",
                            expected="✅ PASS: Status 201, Data matches expected",
                            description="POST request test"
                        )
                    ],
                    expected_output="All API tests passed successfully",
                    tags=["api", "testing", "http"],
                    hints=[
                        "Use fetch for HTTP requests",
                        "Compare response data using JSON.stringify",
                        "Handle async/await properly"
                    ]
                ),
                3: Challenge(
                    id=3,
                    title="UI Component Testing",
                    description="Create a testing framework for UI components.",
                    domain="qea",
                    difficulty="medium",
                    instructions=[
                        "Create a ComponentTester class",
                        "Implement render testing and event simulation",
                        "Add methods to check component state",
                        "Create assertions for UI elements"
                    ],
                    starter_code="""class ComponentTester {
  constructor() {
    this.container = document.createElement('div');
    document.body.appendChild(this.container);
  }
  
  render(html) {
    // Add your code here
    // Should render HTML into container
    // Return rendered element
  }
  
  click(selector) {
    // Add your code here
    // Should find element and simulate click
  }
  
  assertText(selector, expectedText) {
    // Add your code here
    // Should verify element text content
  }
  
  assertVisible(selector) {
    // Add your code here
    // Should check if element is visible
  }
  
  cleanup() {
    // Add your code here
    // Should reset container
  }
}

// Test a simple counter component
const tester = new ComponentTester();

// Render component
tester.render(`
  <div>
    <span id="count">0</span>
    <button id="increment">+</button>
  </div>
`);

// Initial state
tester.assertText('#count', '0');
tester.assertVisible('#increment');

// Click button
tester.click('#increment');
tester.assertText('#count', '1');

// Cleanup
tester.cleanup();""",
                    test_cases=[
                        TestCase(
                            input='assertText("#count", "0")',
                            expected="✅ PASS: Initial count is 0",
                            description="Initial state test"
                        ),
                        TestCase(
                            input='click("#increment")',
                            expected="✅ PASS: Count incremented to 1",
                            description="Click event test"
                        )
                    ],
                    expected_output="All component tests passed",
                    tags=["ui", "testing", "components"],
                    hints=[
                        "Use querySelector for finding elements",
                        "Dispatch custom events for simulation",
                        "Clean up DOM after each test"
                    ]
                ),
                4: Challenge(
                    id=4,
                    title="E2E Test Runner",
                    description="Build an end-to-end test runner for web applications.",
                    domain="qea",
                    difficulty="hard",
                    instructions=[
                        "Create an E2ETester class for browser automation",
                        "Implement navigation and element interaction",
                        "Add waiting and assertion mechanisms",
                        "Create a test scenario runner"
                    ],
                    starter_code="""class E2ETester {
  constructor(baseUrl = 'http://localhost:3000') {
    this.baseUrl = baseUrl;
    this.currentPage = null;
    this.screenshots = [];
  }
  
  async navigate(path) {
    // Add your code here
    // Should simulate page navigation
    // Return page object
  }
  
  async findElement(selector) {
    // Add your code here
    // Should find element with waiting
  }
  
  async click(selector) {
    // Add your code here
    // Should click element with waiting
  }
  
  async type(selector, text) {
    // Add your code here
    // Should type text into element
  }
  
  async waitForElement(selector, timeout = 5000) {
    // Add your code here
    // Should wait for element to appear
  }
  
  async assertElementText(selector, expectedText) {
    // Add your code here
    // Should verify element text with waiting
  }
  
  async takeScreenshot(name) {
    // Add your code here
    // Should capture page state
  }
}

// Create test scenario
const tester = new E2ETester();

// Login flow test
async function testLoginFlow() {
  // Navigate to login
  await tester.navigate('/login');
  
  // Fill form
  await tester.type('#email', 'test@example.com');
  await tester.type('#password', 'password123');
  
  // Submit
  await tester.click('#submit');
  
  // Verify success
  await tester.waitForElement('#dashboard');
  await tester.assertElementText('#welcome', 'Welcome back!');
  
  // Take screenshot
  await tester.takeScreenshot('login-success');
}

// Run test
await testLoginFlow();""",
                    test_cases=[
                        TestCase(
                            input="navigate('/login')",
                            expected="✅ PASS: Navigation successful",
                            description="Navigation test"
                        ),
                        TestCase(
                            input="type('#email', 'test@example.com')",
                            expected="✅ PASS: Text entered successfully",
                            description="Input test"
                        ),
                        TestCase(
                            input="assertElementText('#welcome', 'Welcome back!')",
                            expected="✅ PASS: Welcome message verified",
                            description="Assertion test"
                        )
                    ],
                    expected_output="E2E test completed successfully",
                    tags=["e2e", "testing", "automation"],
                    hints=[
                        "Use Promise.race for timeouts",
                        "Implement retry logic for flaky tests",
                        "Store screenshots for debugging"
                    ]
                ),

                # Full Stack Track Challenges
                5: Challenge(
                    id=5,
                    title="State Management",
                    description="Create a simple state management system for a web application.",
                    domain="fullstack",
                    difficulty="easy",
                    instructions=[
                        "Create a Store class for state management",
                        "Implement state updates with validation",
                        "Add subscription system for state changes",
                        "Handle state persistence in localStorage"
                    ],
                    starter_code="""class Store {
  constructor(initialState = {}) {
    this.state = initialState;
    this.listeners = new Set();
    this.loadFromStorage();
  }
  
  getState() {
    // Add your code here
    // Should return current state
  }
  
  setState(newState) {
    // Add your code here
    // Should update state and notify listeners
  }
  
  subscribe(listener) {
    // Add your code here
    // Should add listener to Set
  }
  
  unsubscribe(listener) {
    // Add your code here
    // Should remove listener
  }
  
  saveToStorage() {
    // Add your code here
    // Should save state to localStorage
  }
  
  loadFromStorage() {
    // Add your code here
    // Should load state from localStorage
  }
}

// Create store instance
const store = new Store({ count: 0, todos: [] });

// Add subscriber
store.subscribe((state) => {
  console.log('State updated:', state);
});

// Update state
store.setState({
  count: store.getState().count + 1,
  todos: [...store.getState().todos, 'New Todo']
});

// Save state
store.saveToStorage();""",
                    test_cases=[
                        TestCase(
                            input="setState({count: 1})",
                            expected="✅ PASS: State updated successfully",
                            description="State update test"
                        ),
                        TestCase(
                            input="saveToStorage()",
                            expected="✅ PASS: State saved to localStorage",
                            description="Persistence test"
                        )
                    ],
                    expected_output="Store working correctly",
                    tags=["state", "frontend", "javascript"],
                    hints=[
                        "Use JSON.stringify for storage",
                        "Implement deep object comparison",
                        "Handle storage errors gracefully"
                    ]
                ),
                6: Challenge(
                    id=6,
                    title="API Router",
                    description="Build a simple API router with middleware support.",
                    domain="fullstack",
                    difficulty="medium",
                    instructions=[
                        "Create a Router class with route handling",
                        "Implement middleware chain execution",
                        "Add support for path parameters",
                        "Handle different HTTP methods"
                    ],
                    starter_code="""class Router {
  constructor() {
    this.routes = new Map();
    this.middleware = [];
  }
  
  use(middleware) {
    // Add your code here
    // Should add middleware to chain
  }
  
  get(path, handler) {
    // Add your code here
    // Should add GET route
  }
  
  post(path, handler) {
    // Add your code here
    // Should add POST route
  }
  
  put(path, handler) {
    // Add your code here
    // Should add PUT route
  }
  
  delete(path, handler) {
    // Add your code here
    // Should add DELETE route
  }
  
  async handle(method, path, body = null) {
    // Add your code here
    // Should execute middleware and route handler
  }
  
  extractParams(path, pattern) {
    // Add your code here
    // Should extract path parameters
  }
}

// Create router instance
const router = new Router();

// Add middleware
router.use((req, next) => {
  console.log(`${req.method} ${req.path}`);
  return next();
});

// Add routes
router.get('/api/users', () => {
  return { status: 200, body: ['user1', 'user2'] };
});

router.post('/api/users', (req) => {
  return { status: 201, body: { id: 1, ...req.body } };
});

router.get('/api/users/:id', (req) => {
  return { status: 200, body: { id: req.params.id } };
});

// Handle requests
await router.handle('GET', '/api/users');
await router.handle('POST', '/api/users', { name: 'test' });
await router.handle('GET', '/api/users/1');""",
                    test_cases=[
                        TestCase(
                            input="GET /api/users",
                            expected="✅ PASS: Returns user list",
                            description="GET route test"
                        ),
                        TestCase(
                            input="POST /api/users",
                            expected="✅ PASS: Creates new user",
                            description="POST route test"
                        ),
                        TestCase(
                            input="GET /api/users/1",
                            expected="✅ PASS: Returns user by ID",
                            description="Path parameter test"
                        )
                    ],
                    expected_output="Router working correctly",
                    tags=["api", "backend", "routing"],
                    hints=[
                        "Use regex for path matching",
                        "Chain middleware with Promises",
                        "Handle 404 for unknown routes"
                    ]
                ),
                7: Challenge(
                    id=7,
                    title="Data Layer",
                    description="Create a data access layer with caching.",
                    domain="fullstack",
                    difficulty="medium",
                    instructions=[
                        "Create a DataStore class with CRUD operations",
                        "Implement LRU cache for performance",
                        "Add data validation and error handling",
                        "Support different data types"
                    ],
                    starter_code="""class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.cache = new Map();
  }
  
  get(key) {
    // Add your code here
    // Should return cached value
  }
  
  put(key, value) {
    // Add your code here
    // Should cache value with LRU eviction
  }
}

class DataStore {
  constructor(capacity = 100) {
    this.data = new Map();
    this.cache = new LRUCache(capacity);
    this.validators = new Map();
  }
  
  addValidator(type, validator) {
    // Add your code here
    // Should add data validator
  }
  
  async create(type, id, data) {
    // Add your code here
    // Should validate and store data
  }
  
  async read(type, id) {
    // Add your code here
    // Should return data with caching
  }
  
  async update(type, id, data) {
    // Add your code here
    // Should update existing data
  }
  
  async delete(type, id) {
    // Add your code here
    // Should remove data and cache
  }
}

// Create data store
const store = new DataStore();

// Add validators
store.addValidator('user', (data) => {
  if (!data.name || !data.email) {
    throw new Error('Name and email required');
  }
});

// Test CRUD operations
await store.create('user', '1', {
  name: 'Test User',
  email: 'test@example.com'
});

const user = await store.read('user', '1');
console.log('User:', user);

await store.update('user', '1', {
  name: 'Updated User',
  email: 'test@example.com'
});

await store.delete('user', '1');""",
                    test_cases=[
                        TestCase(
                            input="create('user', '1', data)",
                            expected="✅ PASS: User created successfully",
                            description="Create operation test"
                        ),
                        TestCase(
                            input="read('user', '1')",
                            expected="✅ PASS: User retrieved from cache",
                            description="Cache hit test"
                        ),
                        TestCase(
                            input="update('user', '1', newData)",
                            expected="✅ PASS: User updated successfully",
                            description="Update operation test"
                        )
                    ],
                    expected_output="DataStore working correctly",
                    tags=["database", "caching", "crud"],
                    hints=[
                        "Use Map for efficient storage",
                        "Implement proper cache invalidation",
                        "Add error boundaries"
                    ]
                ),
                8: Challenge(
                    id=8,
                    title="Full Stack App",
                    description="Build a complete todo application with frontend and backend.",
                    domain="fullstack",
                    difficulty="hard",
                    instructions=[
                        "Create TodoApp with UI components",
                        "Implement state management",
                        "Add backend API integration",
                        "Handle data persistence"
                    ],
                    starter_code="""// Frontend Component
class TodoApp {
  constructor(apiUrl = 'http://localhost:3000/api') {
    this.apiUrl = apiUrl;
    this.state = { todos: [] };
    this.container = null;
  }
  
  async init(containerId) {
    // Add your code here
    // Should initialize UI and load data
  }
  
  setState(newState) {
    // Add your code here
    // Should update state and re-render
  }
  
  render() {
    // Add your code here
    // Should render todo list UI
  }
  
  async addTodo(text) {
    // Add your code here
    // Should add todo and update UI
  }
  
  async toggleTodo(id) {
    // Add your code here
    // Should toggle completion status
  }
  
  async deleteTodo(id) {
    // Add your code here
    // Should delete todo
  }
}

// Backend API
class TodoAPI {
  constructor() {
    this.todos = new Map();
  }
  
  async listTodos() {
    // Add your code here
    // Should return all todos
  }
  
  async createTodo(todo) {
    // Add your code here
    // Should create new todo
  }
  
  async updateTodo(id, updates) {
    // Add your code here
    // Should update todo
  }
  
  async deleteTodo(id) {
    // Add your code here
    // Should delete todo
  }
}

// Initialize app
const api = new TodoAPI();
const app = new TodoApp();

// Start app
await app.init('todo-app');

// Test operations
await app.addTodo('Learn JavaScript');
await app.addTodo('Build Todo App');
await app.toggleTodo(1);
await app.deleteTodo(2);""",
                    test_cases=[
                        TestCase(
                            input="addTodo('Learn JavaScript')",
                            expected="✅ PASS: Todo added successfully",
                            description="Add todo test"
                        ),
                        TestCase(
                            input="toggleTodo(1)",
                            expected="✅ PASS: Todo status toggled",
                            description="Toggle todo test"
                        ),
                        TestCase(
                            input="deleteTodo(2)",
                            expected="✅ PASS: Todo deleted successfully",
                            description="Delete todo test"
                        )
                    ],
                    expected_output="Todo app working correctly",
                    tags=["fullstack", "todo", "integration"],
                    hints=[
                        "Use event delegation",
                        "Implement optimistic updates",
                        "Add error handling"
                    ]
                )
            }

    def get_all_challenges(self) -> List[Challenge]:
        """Get all challenges"""
        if USE_SUPABASE_HTTP:
            data = supabase_get(self.table)
            return [Challenge(**item) for item in data]
        return list(self.challenges.values())

    def get_challenge_by_id(self, challenge_id: int) -> Optional[Challenge]:
        """Get a specific challenge by ID"""
        if USE_SUPABASE_HTTP:
            data = supabase_get(self.table, params={"id": f"eq.{challenge_id}"})
            if data:
                return Challenge(**data[0])
            return None
        return self.challenges.get(challenge_id)

    def get_challenges_by_domain(self, domain: str) -> List[Challenge]:
        """Get all challenges for a specific domain"""
        if USE_SUPABASE_HTTP:
            data = supabase_get(self.table, params={"domain": f"eq.{domain}"})
            return [Challenge(**item) for item in data]
        return [c for c in self.challenges.values() if c.domain.lower() == domain.lower()]

    def create_challenge(self, challenge: Challenge) -> Challenge:
        """Create a new challenge"""
        if USE_SUPABASE_HTTP:
            data = supabase_post(self.table, challenge.dict())
            return Challenge(**data[0]) if data else None
        challenge.id = max(self.challenges.keys()) + 1
        challenge.created_at = datetime.now()
        self.challenges[challenge.id] = challenge
        return challenge

    def update_challenge(self, challenge_id: int, challenge: Challenge) -> Optional[Challenge]:
        """Update an existing challenge"""
        if USE_SUPABASE_HTTP:
            # PATCH not implemented for minimal demo
            return None
        if challenge_id in self.challenges:
            challenge.id = challenge_id
            challenge.updated_at = datetime.now()
            self.challenges[challenge_id] = challenge
            return challenge
        return None

    def delete_challenge(self, challenge_id: int) -> bool:
        """Delete a challenge"""
        if USE_SUPABASE_HTTP:
            # DELETE not implemented for minimal demo
            return False
        if challenge_id in self.challenges:
            del self.challenges[challenge_id]
            return True
        return False 