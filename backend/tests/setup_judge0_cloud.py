#!/usr/bin/env python3
"""
Script to set up Judge0 cloud configuration
"""

import os

def setup_judge0_cloud():
    """Set up Judge0 cloud configuration"""
    
    print("🔧 Setting up Judge0 Cloud Configuration")
    print("=" * 50)
    
    # Read current .env file
    env_path = '.env'
    if os.path.exists(env_path):
        with open(env_path, 'r') as f:
            content = f.read()
        
        lines = content.split('\n')
        updated_lines = []
        
        for line in lines:
            if line.startswith('JUDGE0_API_KEY='):
                updated_lines.append('JUDGE0_API_KEY=your_rapidapi_key_here')
            elif line.startswith('JUDGE0_URL='):
                updated_lines.append('JUDGE0_URL=https://judge0-ce.p.rapidapi.com')
            else:
                updated_lines.append(line)
        
        # Write back the updated content
        with open(env_path, 'w') as f:
            f.write('\n'.join(updated_lines))
        
        print("✅ .env file updated with Judge0 cloud configuration!")
        print()
        print("📋 Next steps:")
        print("1. Get a free API key from: https://rapidapi.com/judge0-official/api/judge0-ce/")
        print("2. Replace 'your_rapidapi_key_here' in the .env file with your actual API key")
        print("3. Test the setup with: python test_judge0_only.py")
        print()
        print("🔗 RapidAPI Judge0 CE: https://rapidapi.com/judge0-official/api/judge0-ce/")
        print("📖 Free tier: 100 requests per month")
        
    else:
        print("❌ .env file not found!")

if __name__ == "__main__":
    setup_judge0_cloud() 