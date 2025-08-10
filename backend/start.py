#!/usr/bin/env python3
"""
CodeCraft Backend Startup Script
"""

import uvicorn
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

if __name__ == "__main__":
    # Get configuration from environment
    host = os.getenv("API_HOST", "0.0.0.0")
    port = int(os.getenv("API_PORT", "8000"))
    debug = os.getenv("DEBUG", "false").lower() == "true"
    
    print(f"🚀 Starting CodeCraft Backend on {host}:{port}")
    print(f"🔧 Debug mode: {debug}")
    
    # Import the app from main module
    from main import app
    
    # Start the server
    uvicorn.run(
        app,
        host=host,
        port=port,
        reload=debug,
        log_level="info" if debug else "warning"
    ) 