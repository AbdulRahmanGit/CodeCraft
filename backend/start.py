#!/usr/bin/env python3
"""
CodeCraft Backend Startup Script - Production Ready
"""

import uvicorn
import os
import sys
import logging
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configure logging for production
def setup_logging():
    """Setup logging based on environment"""
    env = os.getenv("ENVIRONMENT", "development")
    
    if env == "production":
        logging.basicConfig(
            level=logging.INFO,
            format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
            handlers=[
                logging.StreamHandler(sys.stdout),
                logging.FileHandler('app.log')
            ]
        )
    else:
        logging.basicConfig(
            level=logging.DEBUG,
            format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
        )

def validate_environment():
    """Validate required environment variables for production"""
    env = os.getenv("ENVIRONMENT", "development")
    
    if env == "production":
        required_vars = [
            "SUPABASE_DB_URL",
            "JUDGE0_API_KEY",
            "JUDGE0_URL"
        ]
        
        missing_vars = []
        for var in required_vars:
            if not os.getenv(var):
                missing_vars.append(var)
        
        if missing_vars:
            print(f"❌ Missing required environment variables for production: {', '.join(missing_vars)}")
            print("Please set these variables before starting the application.")
            sys.exit(1)
        
        print("✅ All required environment variables are set")

def get_server_config():
    """Get server configuration based on environment"""
    env = os.getenv("ENVIRONMENT", "development")
    
    if env == "production":
        # Production configuration
        host = os.getenv("API_HOST", "0.0.0.0")
        port = int(os.getenv("API_PORT", "8000"))
        debug = False  # Never enable debug in production
        reload = False  # Never enable reload in production
        log_level = "warning"
        workers = int(os.getenv("WORKERS", "1"))
        
        print(f"🚀 Production Mode Configuration:")
        print(f"   Host: {host}")
        print(f"   Port: {port}")
        print(f"   Workers: {workers}")
        print(f"   Debug: {debug}")
        print(f"   Reload: {reload}")
        
        return {
            "host": host,
            "port": port,
            "debug": debug,
            "reload": reload,
            "log_level": log_level,
            "workers": workers
        }
    else:
        # Development configuration
        host = os.getenv("API_HOST", "127.0.0.1")
        port = int(os.getenv("API_PORT", "8000"))
        debug = os.getenv("DEBUG", "true").lower() == "true"
        reload = debug
        log_level = "debug" if debug else "info"
        
        print(f"🔧 Development Mode Configuration:")
        print(f"   Host: {host}")
        print(f"   Port: {port}")
        print(f"   Debug: {debug}")
        print(f"   Reload: {reload}")
        
        return {
            "host": host,
            "port": port,
            "debug": debug,
            "reload": reload,
            "log_level": log_level,
            "workers": 1
        }

if __name__ == "__main__":
    try:
        # Setup logging
        setup_logging()
        
        # Validate environment
        validate_environment()
        
        # Get configuration
        config = get_server_config()
        
        print(f"\n🚀 Starting CodeCraft Backend...")
        print(f"   Environment: {os.getenv('ENVIRONMENT', 'development')}")
        print(f"   Database: {'Supabase' if os.getenv('SUPABASE_DB_URL') else 'Local SQLite'}")
        print(f"   Judge0: {'Cloud API' if os.getenv('JUDGE0_API_KEY') else 'Local'}")
        
        # Import the app from main module
        from main import app
        
        # Start the server
        if config["workers"] > 1 and os.getenv("ENVIRONMENT") == "production":
            # Production with multiple workers
            uvicorn.run(
                "main:app",
                host=config["host"],
                port=config["port"],
                reload=config["reload"],
                log_level=config["log_level"],
                workers=config["workers"]
            )
        else:
            # Single worker (development or single-worker production)
            if config["reload"]:
                # When reload is True, use import string
                uvicorn.run(
                    "main:app",
                    host=config["host"],
                    port=config["port"],
                    reload=config["reload"],
                    log_level=config["log_level"]
                )
            else:
                # When reload is False, use imported app object
                uvicorn.run(
                    app,
                    host=config["host"],
                    port=config["port"],
                    reload=config["reload"],
                    log_level=config["log_level"]
                )
            
    except ImportError as e:
        print(f"❌ Import error: {e}")
        print("Make sure all required packages are installed:")
        print("pip install -r requirements.txt")
        sys.exit(1)
    except Exception as e:
        print(f"❌ Failed to start server: {e}")
        sys.exit(1) 