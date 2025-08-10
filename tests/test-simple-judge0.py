#!/usr/bin/env python3
"""
Simple Judge0 Test
"""

import asyncio
import sys
import os

# Add the backend directory to the path
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from dotenv import load_dotenv
load_dotenv('backend/.env')

async def test():
    print("🧪 Simple Judge0 Test\n")
    
    try:
        from services.judge0_executor import judge0_executor
        print("✅ Judge0 executor imported")
        
        # Test health check
        is_healthy = await judge0_executor.health_check()
        print(f"Health check: {'✅ Healthy' if is_healthy else '❌ Not healthy'}")
        
        # Test execution
        result = await judge0_executor.execute_code(
            code='print("Hello!")',
            language='python',
            test_cases=[]
        )
        
        print(f"Result: {result}")
        
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(test()) 