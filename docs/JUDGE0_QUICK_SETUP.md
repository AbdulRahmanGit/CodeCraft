# 🚀 Judge0 Quick Setup - Immediate Functionality

## ⚡ **Get Started in 5 Minutes**

### **Step 1: Get Free API Key**
1. Go to [RapidAPI Judge0](https://rapidapi.com/judge0-official/api/judge0-ce/)
2. Click "Subscribe to Test"
3. Choose **FREE** plan (100 requests/day)
4. Copy your API key

### **Step 2: Configure Environment**
```bash
# In backend/.env file
JUDGE0_API_KEY=your_rapidapi_key_here
JUDGE0_URL=https://judge0-ce.p.rapidapi.com
```

### **Step 3: Test Immediately**
```bash
# Run the test script
node test-judge0-setup.js
```

## 🎯 **What Judge0 Does vs What You Need to Do**

### **✅ Judge0 Handles:**
- **Code Compilation**: Automatically compiles code
- **Code Execution**: Runs code in sandboxed environment
- **Language Detection**: Supports 60+ languages
- **Resource Limits**: CPU, memory, time limits
- **Error Capture**: Compilation errors, runtime errors
- **Output Capture**: stdout, stderr, exit codes

### **❌ You Need to Handle:**
- **Test Cases**: Define expected inputs/outputs
- **Validation**: Check if output matches expected
- **Scoring**: Calculate success/failure rates
- **User Interface**: Display results to users

## 🔧 **Code Compilation vs Test Cases**

### **Judge0 Compilation Process:**
```python
# Judge0 automatically handles:
1. Language detection (Python, Java, C++, etc.)
2. Compilation (if needed)
3. Execution in sandbox
4. Output capture
5. Error reporting
```

### **Your Test Case Process:**
```python
# You define test cases:
test_cases = [
    {"input": "5", "expected": "120"},  # factorial(5) = 120
    {"input": "0", "expected": "1"},    # factorial(0) = 1
    {"input": "3", "expected": "6"}     # factorial(3) = 6
]

# Judge0 runs code with each input
# You compare output with expected
```

## 💻 **Example: Complete Flow**

### **User Submits Code:**
```python
def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n-1)

n = int(input())
print(factorial(n))
```

### **Your System:**
1. **Send to Judge0** with test cases
2. **Judge0 Compiles & Executes** (handles compilation automatically)
3. **Judge0 Returns Results** (output, errors, timing)
4. **You Validate Results** against expected outputs
5. **Display to User** (success/failure, score)

## 🎯 **Immediate Implementation** 