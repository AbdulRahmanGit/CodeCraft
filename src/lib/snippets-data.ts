export interface CodeSnippet {
  id: string
  title: string
  description: string
  language: string
  code: string
  tags: string[]
  category: string
  difficulty: 'beginner' | 'intermediate' | 'advanced'
}

export const CODE_SNIPPETS: CodeSnippet[] = [
  // Python Algorithms
  {
    id: 'python-binary-search',
    title: 'Binary Search',
    description: 'Efficient binary search algorithm implementation',
    language: 'python',
    code: `def binary_search(arr, target):
    """
    Binary search implementation
    Returns index of target if found, -1 otherwise
    """
    left, right = 0, len(arr) - 1
    
    while left <= right:
        mid = (left + right) // 2
        
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    
    return -1

# Example usage
numbers = [1, 3, 5, 7, 9, 11, 13, 15]
target = 7
result = binary_search(numbers, target)
print(f"Found {target} at index: {result}")`,
    tags: ['search', 'algorithm', 'efficient'],
    category: 'algorithms',
    difficulty: 'intermediate'
  },
  
  {
    id: 'python-quick-sort',
    title: 'Quick Sort',
    description: 'Quick sort algorithm implementation',
    language: 'python',
    code: `def quick_sort(arr):
    """
    Quick sort implementation
    Returns sorted array
    """
    if len(arr) <= 1:
        return arr
    
    pivot = arr[len(arr) // 2]
    left = [x for x in arr if x < pivot]
    middle = [x for x in arr if x == pivot]
    right = [x for x in arr if x > pivot]
    
    return quick_sort(left) + middle + quick_sort(right)

# Example usage
numbers = [64, 34, 25, 12, 22, 11, 90]
sorted_numbers = quick_sort(numbers)
print(f"Sorted array: {sorted_numbers}")`,
    tags: ['sorting', 'algorithm', 'recursive'],
    category: 'algorithms',
    difficulty: 'intermediate'
  },

  // JavaScript Algorithms
  {
    id: 'javascript-bubble-sort',
    title: 'Bubble Sort',
    description: 'Simple bubble sort implementation in JavaScript',
    language: 'javascript',
    code: `function bubbleSort(arr) {
    const n = arr.length;
    
    for (let i = 0; i < n - 1; i++) {
        for (let j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                // Swap elements
                [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
            }
        }
    }
    
    return arr;
}

// Example usage
const numbers = [64, 34, 25, 12, 22, 11, 90];
console.log("Original array:", numbers);
console.log("Sorted array:", bubbleSort([...numbers]));`,
    tags: ['sorting', 'algorithm', 'simple'],
    category: 'algorithms',
    difficulty: 'beginner'
  },

  // Data Structures
  {
    id: 'python-linked-list',
    title: 'Linked List',
    description: 'Simple linked list implementation in Python',
    language: 'python',
    code: `class Node:
    def __init__(self, data):
        self.data = data
        self.next = None

class LinkedList:
    def __init__(self):
        self.head = None
    
    def append(self, data):
        new_node = Node(data)
        
        if not self.head:
            self.head = new_node
            return
        
        current = self.head
        while current.next:
            current = current.next
        
        current.next = new_node
    
    def display(self):
        current = self.head
        while current:
            print(current.data, end=" -> ")
            current = current.next
        print("None")

# Example usage
ll = LinkedList()
ll.append(1)
ll.append(2)
ll.append(3)
ll.display()`,
    tags: ['data-structure', 'linked-list', 'node'],
    category: 'data-structures',
    difficulty: 'intermediate'
  },

  // Web Development
  {
    id: 'javascript-fetch-api',
    title: 'Fetch API Example',
    description: 'Modern JavaScript fetch API usage',
    language: 'javascript',
    code: `// Basic GET request
async function fetchData(url) {
    try {
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(\`HTTP error! status: \${response.status}\`);
        }
        
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Fetch error:', error);
        throw error;
    }
}

// POST request with JSON data
async function postData(url, data) {
    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        
        return await response.json();
    } catch (error) {
        console.error('POST error:', error);
        throw error;
    }
}

// Example usage
fetchData('https://api.example.com/users')
    .then(data => console.log('Users:', data))
    .catch(error => console.error('Error:', error));`,
    tags: ['api', 'http', 'async', 'fetch'],
    category: 'web-development',
    difficulty: 'intermediate'
  },

  // Utilities
  {
    id: 'python-file-handler',
    title: 'File Handler',
    description: 'Safe file reading and writing utilities',
    language: 'python',
    code: `import json
import csv
from pathlib import Path

class FileHandler:
    @staticmethod
    def read_text_file(file_path):
        """Read text file safely"""
        try:
            with open(file_path, 'r', encoding='utf-8') as file:
                return file.read()
        except FileNotFoundError:
            print(f"File not found: {file_path}")
            return None
        except Exception as e:
            print(f"Error reading file: {e}")
            return None
    
    @staticmethod
    def write_text_file(file_path, content):
        """Write text file safely"""
        try:
            with open(file_path, 'w', encoding='utf-8') as file:
                file.write(content)
            return True
        except Exception as e:
            print(f"Error writing file: {e}")
            return False
    
    @staticmethod
    def read_json_file(file_path):
        """Read JSON file safely"""
        try:
            with open(file_path, 'r', encoding='utf-8') as file:
                return json.load(file)
        except Exception as e:
            print(f"Error reading JSON file: {e}")
            return None
    
    @staticmethod
    def write_json_file(file_path, data):
        """Write JSON file safely"""
        try:
            with open(file_path, 'w', encoding='utf-8') as file:
                json.dump(data, file, indent=2)
            return True
        except Exception as e:
            print(f"Error writing JSON file: {e}")
            return False

# Example usage
handler = FileHandler()
content = handler.read_text_file('example.txt')
if content:
    print("File content:", content)`,
    tags: ['file', 'io', 'json', 'csv'],
    category: 'utilities',
    difficulty: 'beginner'
  },

  // Templates
  {
    id: 'python-class-template',
    title: 'Class Template',
    description: 'Standard Python class template with common methods',
    language: 'python',
    code: `class MyClass:
    """
    A template class with common methods and properties
    """
    
    def __init__(self, name, value=0):
        """
        Initialize the class with name and optional value
        """
        self.name = name
        self.value = value
        self._private_var = None
    
    def __str__(self):
        """
        String representation of the object
        """
        return f"MyClass(name='{self.name}', value={self.value})"
    
    def __repr__(self):
        """
        Detailed string representation for debugging
        """
        return f"MyClass(name='{self.name}', value={self.value}, _private_var={self._private_var})"
    
    @property
    def private_var(self):
        """
        Getter for private variable
        """
        return self._private_var
    
    @private_var.setter
    def private_var(self, value):
        """
        Setter for private variable with validation
        """
        if isinstance(value, (int, float)):
            self._private_var = value
        else:
            raise ValueError("private_var must be a number")
    
    def get_info(self):
        """
        Get formatted information about the object
        """
        return {
            'name': self.name,
            'value': self.value,
            'private_var': self._private_var
        }
    
    def update_value(self, new_value):
        """
        Update the value with validation
        """
        if isinstance(new_value, (int, float)):
            self.value = new_value
            return True
        return False

# Example usage
obj = MyClass("Test", 42)
obj.private_var = 100
print(obj)
print(obj.get_info())`,
    tags: ['class', 'template', 'oop', 'properties'],
    category: 'templates',
    difficulty: 'intermediate'
  },

  // Java Examples
  {
    id: 'java-hello-world',
    title: 'Hello World',
    description: 'Basic Java Hello World program',
    language: 'java',
    code: `public class HelloWorld {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
        
        // Print command line arguments
        if (args.length > 0) {
            System.out.println("Arguments:");
            for (int i = 0; i < args.length; i++) {
                System.out.println("  " + i + ": " + args[i]);
            }
        }
    }
}`,
    tags: ['hello-world', 'basic', 'main'],
    category: 'templates',
    difficulty: 'beginner'
  },

  // C++ Examples
  {
    id: 'cpp-vector-example',
    title: 'Vector Operations',
    description: 'Common C++ vector operations and algorithms',
    language: 'cpp',
    code: `#include <iostream>
#include <vector>
#include <algorithm>
#include <numeric>

using namespace std;

int main() {
    // Create and initialize vector
    vector<int> numbers = {3, 1, 4, 1, 5, 9, 2, 6};
    
    cout << "Original vector: ";
    for (int num : numbers) {
        cout << num << " ";
    }
    cout << endl;
    
    // Sort vector
    sort(numbers.begin(), numbers.end());
    cout << "Sorted vector: ";
    for (int num : numbers) {
        cout << num << " ";
    }
    cout << endl;
    
    // Find element
    auto it = find(numbers.begin(), numbers.end(), 5);
    if (it != numbers.end()) {
        cout << "Found 5 at position: " << (it - numbers.begin()) << endl;
    }
    
    // Calculate sum
    int sum = accumulate(numbers.begin(), numbers.end(), 0);
    cout << "Sum: " << sum << endl;
    
    // Remove duplicates
    numbers.erase(unique(numbers.begin(), numbers.end()), numbers.end());
    cout << "After removing duplicates: ";
    for (int num : numbers) {
        cout << num << " ";
    }
    cout << endl;
    
    return 0;
}`,
    tags: ['vector', 'stl', 'algorithms', 'sort'],
    category: 'data-structures',
    difficulty: 'intermediate'
  }
]

export const getSnippetsByCategory = (category: string) => {
  return CODE_SNIPPETS.filter(snippet => snippet.category === category)
}

export const getSnippetsByLanguage = (language: string) => {
  return CODE_SNIPPETS.filter(snippet => snippet.language === language)
}

export const getSnippetsByDifficulty = (difficulty: string) => {
  return CODE_SNIPPETS.filter(snippet => snippet.difficulty === difficulty)
}

export const searchSnippets = (query: string) => {
  const lowercaseQuery = query.toLowerCase()
  return CODE_SNIPPETS.filter(snippet => 
    snippet.title.toLowerCase().includes(lowercaseQuery) ||
    snippet.description.toLowerCase().includes(lowercaseQuery) ||
    snippet.tags.some(tag => tag.toLowerCase().includes(lowercaseQuery))
  )
} 