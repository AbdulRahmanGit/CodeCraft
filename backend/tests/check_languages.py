#!/usr/bin/env python3
"""
Script to check which languages are actually available on the system
"""

import subprocess
import sys

def check_language(command, name):
    """Check if a language command is available"""
    try:
        result = subprocess.run(command, capture_output=True, text=True, timeout=5)
        return result.returncode == 0
    except:
        return False

def main():
    print("🔍 Checking available languages on the system...")
    print("=" * 50)
    
    languages = [
        (['python', '--version'], 'Python'),
        (['node', '--version'], 'Node.js'),
        (['ts-node', '--version'], 'TypeScript'),
        (['java', '--version'], 'Java Runtime'),
        (['javac', '--version'], 'Java Compiler'),
        (['g++', '--version'], 'C++ Compiler'),
        (['go', 'version'], 'Go'),
        (['rustc', '--version'], 'Rust'),
        (['dotnet', '--version'], 'C# (.NET)'),
    ]
    
    available = []
    not_available = []
    
    for command, name in languages:
        is_available = check_language(command, name)
        status = "✅ Available" if is_available else "❌ Not available"
        print(f"{name:15} {status}")
        
        if is_available:
            available.append(name)
        else:
            not_available.append(name)
    
    print("\n" + "=" * 50)
    print(f"✅ Available: {', '.join(available)}")
    print(f"❌ Not available: {', '.join(not_available)}")
    
    return available, not_available

if __name__ == "__main__":
    main() 