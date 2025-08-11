from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn
import os
import logging
from contextlib import asynccontextmanager
from dotenv import load_dotenv
from services.judge0_executor import judge0_executor
from services.hybrid_executor import free_executor  # Add missing import

from services.email_service import email_service
import random
import string
import json
import time
from services.challenge_service import ChallengeService
from models.challenge import Challenge
from models.user_email_preferences import (
    UserEmailPreferences, EmailLog, 
    UserEmailPreferencesCreate, UserEmailPreferencesUpdate, UserEmailPreferencesResponse,
    EmailLogResponse
)
from services.email_content_service import send_daily_digest
from jobs.email_automation import run_daily_email_job
from datetime import datetime
from typing import List
from database.database import db, create_tables

load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    try:
        create_tables()
        print("✅ Backend started successfully")
    except Exception as e:
        print(f"⚠️  Failed to create tables: {e}")
        # In production, don't fail startup for database issues
        if os.getenv("ENVIRONMENT") == "production":
            logger.warning("Database connection failed, but continuing startup")
    yield
    # Shutdown
    print("🔄 Backend shutting down")

app = FastAPI(title="CodeCraft Backend", version="1.0.0", lifespan=lifespan)

# CORS middleware - Production-ready configuration
def get_cors_origins():
    """Get CORS origins based on environment"""
    env = os.getenv("ENVIRONMENT", "development")
    
    if env == "production":
        # Production: Only allow specific domains
        origins = [
            os.getenv("FRONTEND_URL", "https://your-domain.vercel.app"),
            os.getenv("AZURE_FRONTEND_URL", "https://your-azure-app.azurewebsites.net")
        ]
        # Filter out None values
        origins = [origin for origin in origins if origin]
        
        # Fallback to environment variable if no origins set
        if not origins:
            origins = ["https://codecraft.vercel.app"]  # Default production domain
    else:
        # Development: Allow localhost
        origins = [
            "http://localhost:3000",
            "http://localhost:3001",
            "http://127.0.0.1:3000",
            "http://127.0.0.1:3001"
        ]
    
    return origins

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_cors_origins(),
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# Initialize services
# judge0_executor is imported from services.judge0_executor
challenge_service = ChallengeService()

# Startup and shutdown events are handled by the lifespan context manager

# Pydantic models
class CodeExecutionRequest(BaseModel):
    code: str
    language: str = "python"
    test_cases: list = []

class OTPRequest(BaseModel):
    email: str
    otp: str = None

class OTPVerificationRequest(BaseModel):
    email: str
    otp: str

# Code persistence models removed - using local storage instead

# Demo information endpoint
@app.get("/demo-info")
async def get_demo_info():
    """Get demo account information for easy access"""
    return {
        "demo_account": {
            "email": "demo@codecraft.com",
            "otp": "123456",
            "purpose": "Easy access to dashboard for project showcase",
            "features": [
                "Full dashboard access",
                "All challenge domains",
                "Code execution",
                "Progress tracking",
                "Email preferences"
            ],
            "note": "This is a demo account for showcasing the CodeCraft project. Use these credentials to quickly access all features."
        },
        "how_to_use": [
            "1. Go to the login page",
            "2. Enter email: demo@codecraft.com",
            "3. Click 'Send OTP'",
            "4. Enter OTP: 123456",
            "5. Access the full dashboard"
        ]
    }

# Health check endpoint
@app.get("/health")
async def health_check():
    """Health check endpoint"""
    try:
        # Check if email service is configured
        email_status = "configured" if not email_service.mock_mode else "mock"
        
        # Check database connectivity
        db_status = "healthy"
        try:
            # Check if we're using HTTP mode or direct database
            from database.database import USE_SUPABASE_HTTP
            if USE_SUPABASE_HTTP:
                db_status = "healthy (HTTP mode)"
            else:
                # Only import engine when not in HTTP mode
                from database.database import engine
                # Simple database check for direct connection
                with engine.connect() as conn:
                    conn.execute("SELECT 1")
        except Exception as e:
            db_status = f"unhealthy: {str(e)}"
        
        # Check Judge0 connectivity
        judge0_status = "healthy"
        try:
            await judge0_executor.health_check()
        except Exception as e:
            judge0_status = f"unhealthy: {str(e)}"
        
        return {
            "status": "healthy" if db_status == "healthy" and judge0_status == "healthy" else "degraded",
            "environment": os.getenv("ENVIRONMENT", "development"),
            "services": {
                "api": "healthy",
                "database": db_status,
                "email": email_status,
                "judge0_executor": judge0_status,
                "free_executor": "healthy"
            },
            "timestamp": datetime.now().isoformat()
        }
    except Exception as e:
        logger.error(f"Health check failed: {e}")
        return {
            "status": "unhealthy",
            "error": str(e),
            "timestamp": datetime.now().isoformat()
        }

# OTP endpoints
@app.post("/api/otp/send")
async def send_otp(request: OTPRequest):
    """Send OTP to user email"""
    try:
        # Input validation
        if not request.email or not isinstance(request.email, str):
            raise HTTPException(status_code=400, detail="Valid email is required")
        
        # Basic email format validation
        if "@" not in request.email or "." not in request.email:
            raise HTTPException(status_code=400, detail="Invalid email format")
        
        # TEST EMAIL FOR DEMO - Easy access to dashboard
        TEST_EMAIL = "demo@codecraft.com"
        TEST_OTP = "123456"  # Fixed OTP for demo purposes
        
        if request.email.lower() == TEST_EMAIL.lower():
            logger.info(f"Demo email detected: {request.email}")
            return {
                "message": "Demo OTP sent successfully",
                "otp": TEST_OTP,  # Always show OTP for demo email
                "demo_mode": True,
                "note": "This is a demo account for showcasing the project"
            }
        
        # Rate limiting check (basic implementation)
        if hasattr(send_otp, '_rate_limit'):
            client_ip = request.client.host if request.client else "unknown"
            # Simple rate limiting - in production use Redis
            if client_ip in send_otp._rate_limit:
                last_request = send_otp._rate_limit[client_ip]
                if time.time() - last_request < 60:  # 1 minute cooldown
                    raise HTTPException(status_code=429, detail="Rate limit exceeded. Please wait before requesting another OTP.")
            send_otp._rate_limit[client_ip] = time.time()
        else:
            send_otp._rate_limit = {}
        
        # Generate OTP for real emails
        otp = ''.join(random.choices(string.digits, k=6))
        
        # Store OTP (in production, use Redis with expiration)
        # For now, we'll just return it (not secure for production)
        
        # Send email
        try:
            email_result = email_service.send_otp_email(request.email, otp)
            logger.info(f"OTP sent to {request.email}")
            
            return {
                "message": "OTP sent successfully",
                "otp": otp if os.getenv("DEBUG") == "true" else None,  # Only show OTP in debug mode
                "demo_mode": False
            }
        except Exception as e:
            logger.error(f"Failed to send email: {e}")
            raise HTTPException(status_code=500, detail="Failed to send OTP email")
            
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Unexpected error in send_otp: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@app.post("/api/otp/verify")
async def verify_otp(request: OTPVerificationRequest):
    """Verify OTP and authenticate user"""
    try:
        # Input validation
        if not request.email or not isinstance(request.email, str):
            raise HTTPException(status_code=400, detail="Valid email is required")
        
        if not request.otp or not isinstance(request.otp, str):
            raise HTTPException(status_code=400, detail="Valid OTP is required")
        
        # Basic email format validation
        if "@" not in request.email or "." not in request.email:
            raise HTTPException(status_code=400, detail="Invalid email format")
        
        # Basic OTP format validation (6 digits)
        if not request.otp.isdigit() or len(request.otp) != 6:
            raise HTTPException(status_code=400, detail="Invalid OTP format")
        
        # TEST EMAIL FOR DEMO - Easy access to dashboard
        TEST_EMAIL = "demo@codecraft.com"
        TEST_OTP = "123456"  # Fixed OTP for demo purposes
        
        # Check if this is the demo email
        if request.email.lower() == TEST_EMAIL.lower():
            if request.otp == TEST_OTP:
                logger.info(f"Demo user authenticated: {request.email}")
                
                # Create demo user session with enhanced data for showcase
                user_data = {
                    "email": request.email,
                    "id": 999999,  # Special demo user ID
                    "role": "demo_user",
                    "name": "Demo User",
                    "domain_preference": "python",
                    "demo_mode": True
                }
                
                # Generate demo token
                token = f"demo_token_{user_data['id']}_{int(time.time())}"
                
                return {
                    "message": "Demo user authenticated successfully",
                    "token": token,
                    "user": user_data,
                    "demo_mode": True,
                    "note": "Welcome to CodeCraft Demo! You can now explore all features."
                }
            else:
                raise HTTPException(status_code=400, detail="Invalid demo OTP. Use: 123456")
        
        # Regular OTP verification for non-demo emails
        # In production, verify OTP against stored value with expiration
        # For now, we'll accept any 6-digit OTP (not secure for production)
        
        # Generate JWT token
        try:
            # Create user session
            user_data = {
                "email": request.email,
                "id": hash(request.email) % 1000000,  # Simple hash for demo
                "role": "student"
            }
            
            # In production, use proper JWT library with expiration
            token = f"demo_token_{user_data['id']}_{int(time.time())}"
            
            logger.info(f"User authenticated: {request.email}")
            
            return {
                "message": "OTP verified successfully",
                "token": token,
                "user": user_data,
                "demo_mode": False
            }
            
        except Exception as e:
            logger.error(f"Token generation failed: {e}")
            raise HTTPException(status_code=500, detail="Authentication failed")
            
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Unexpected error in verify_otp: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

# Code execution endpoint
@app.post("/execute")
async def execute_code(request: CodeExecutionRequest):
    """Execute code using hybrid approach: Judge0 first, then Free Executor as fallback"""
    try:
        logger.info(f"Executing {request.language} code: {len(request.code)} characters")
        logger.info(f"Code: {request.code[:100]}...")
        
        # Try Judge0 first
        try:
            result = await judge0_executor.execute_code(
                code=request.code,
                language=request.language,
                test_cases=request.test_cases
            )
            
            logger.info(f"Judge0 execution completed: {result}")
            
            # Check if Judge0 execution was successful
            if result.get("status") == "completed":
                return {
                    "execution_id": f"exec_{int(time.time())}",
                    "status": "completed",
                    "output": result.get("output", ""),
                    "error": None,
                    "execution_time": result.get("execution_time", 0),
                    "memory_used": result.get("memory_used", 0),
                    "test_results": result.get("test_results", []),
                    "executor": "judge0"
                }
            else:
                logger.warning(f"Judge0 execution failed with status '{result.get('status')}': {result.get('error')}, trying Free Executor")
                raise Exception(f"Judge0 failed: {result.get('error', 'Unknown error')}")
                
        except Exception as judge0_error:
            logger.warning(f"Judge0 execution failed: {judge0_error}, trying Free Executor")
            
            # Fallback to Free Executor
            try:
                result = await free_executor.execute_code(
                    code=request.code,
                    language=request.language,
                    test_cases=request.test_cases
                )
                
                logger.info(f"Free Executor execution completed: {result}")
                
                if result.get("status") == "completed":
                    return {
                        "execution_id": f"exec_{int(time.time())}",
                        "status": "completed",
                        "output": result.get("output", ""),
                        "error": None,
                        "execution_time": result.get("execution_time", 0),
                        "memory_used": result.get("memory_used", 0),
                        "test_results": result.get("test_results", []),
                        "executor": "free"
                    }
                else:
                    return {
                        "execution_id": f"exec_{int(time.time())}",
                        "status": "error",
                        "output": "",
                        "error": result.get("error", "Free Executor failed"),
                        "execution_time": result.get("execution_time", 0),
                        "memory_used": result.get("memory_used", 0),
                        "test_results": [],
                        "executor": "free"
                    }
                    
            except Exception as free_error:
                logger.error(f"Free Executor also failed: {free_error}")
                return {
                    "execution_id": f"exec_{int(time.time())}",
                    "status": "error",
                    "output": "",
                    "error": f"Both executors failed. Judge0: {judge0_error}, Free: {free_error}",
                    "execution_time": 0,
                    "memory_used": 0,
                    "test_results": [],
                    "executor": "none"
                }
        
    except Exception as e:
        logger.error(f"Code execution failed: {e}")
        return {
            "execution_id": f"exec_{int(time.time())}",
            "status": "error",
            "output": "",
            "error": str(e),
            "execution_time": 0,
            "memory_used": 0,
            "test_results": [],
            "executor": "none"
        }

# Assessment endpoint
@app.post("/assess")
async def assess_submission(request: CodeExecutionRequest):
    """Assess code submission with test cases"""
    try:
        if not request.test_cases:
            raise HTTPException(status_code=400, detail="Test cases required")
        
        results = []
        total_score = 0
        
        for i, test_case in enumerate(request.test_cases):
            # Try Judge0 first, then fallback to Free Executor
            result = None
            try:
                result = await judge0_executor.execute_code(
                    code=request.code,
                    language=request.language,
                    test_cases=[test_case]
                )
            except Exception as judge0_error:
                logger.warning(f"Judge0 failed for test case {i+1}, trying Free Executor: {judge0_error}")
                try:
                    result = await free_executor.execute_code(
                        code=request.code,
                        language=request.language,
                        test_cases=[test_case]
                    )
                except Exception as free_error:
                    logger.error(f"Both executors failed for test case {i+1}: {free_error}")
                    result = {
                        "status": "error",
                        "output": "",
                        "error": f"Execution failed: {free_error}"
                    }
            
            expected = test_case.get("expected", "")
            actual = result.get("output", "").strip()
            
            passed = expected == actual
            score = 100 if passed else 0
            total_score += score
            
            results.append({
                "test_case": i + 1,
                "input": test_case.get("input", ""),
                "expected": expected,
                "actual": actual,
                "passed": passed,
                "score": score
            })
        
        avg_score = total_score / len(request.test_cases) if request.test_cases else 0
        
        return {
            "results": results,
            "total_score": total_score,
            "average_score": avg_score,
            "passed_tests": len([r for r in results if r["passed"]]),
            "total_tests": len(results)
        }
        
    except Exception as e:
        logger.error(f"Assessment failed: {e}")
        raise HTTPException(status_code=500, detail="Assessment failed")

# Code persistence endpoints removed - using local storage instead

# Health check endpoint
@app.get("/api/challenges")
async def get_challenges(domain: str = None):
    """Get all challenges or challenges by domain"""
    try:
        if domain:
            challenges = challenge_service.get_challenges_by_domain(domain)
        else:
            challenges = challenge_service.get_all_challenges()
        
        return {
            "success": True,
            "data": challenges
        }
    except Exception as e:
        logger.error(f"Error fetching challenges: {e}")
        return {
            "success": False,
            "error": "Failed to fetch challenges"
        }

@app.get("/api/challenges/{challenge_id}")
async def get_challenge(challenge_id: int):
    """Get a specific challenge by ID"""
    try:
        challenge = challenge_service.get_challenge_by_id(challenge_id)
        if not challenge:
            raise HTTPException(status_code=404, detail="Challenge not found")
        
        return {
            "success": True,
            "data": challenge
        }
    except HTTPException as he:
        raise he
    except Exception as e:
        logger.error(f"Error fetching challenge: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch challenge")

@app.post("/api/challenges")
async def create_challenge(challenge: Challenge):
    """Create a new challenge"""
    try:
        new_challenge = challenge_service.create_challenge(challenge)
        return {
            "success": True,
            "data": new_challenge
        }
    except Exception as e:
        logger.error(f"Error creating challenge: {e}")
        raise HTTPException(status_code=500, detail="Failed to create challenge")

@app.put("/api/challenges/{challenge_id}")
async def update_challenge(challenge_id: int, challenge: Challenge):
    """Update an existing challenge"""
    try:
        updated_challenge = challenge_service.update_challenge(challenge_id, challenge)
        if not updated_challenge:
            raise HTTPException(status_code=404, detail="Challenge not found")
        
        return {
            "success": True,
            "data": updated_challenge
        }
    except HTTPException as he:
        raise he
    except Exception as e:
        logger.error(f"Error updating challenge: {e}")
        raise HTTPException(status_code=500, detail="Failed to update challenge")

@app.delete("/api/challenges/{challenge_id}")
async def delete_challenge(challenge_id: int):
    """Delete a challenge"""
    try:
        if not challenge_service.delete_challenge(challenge_id):
            raise HTTPException(status_code=404, detail="Challenge not found")
        
        return {
            "success": True,
            "message": "Challenge deleted successfully"
        }
    except HTTPException as he:
        raise he
    except Exception as e:
        logger.error(f"Error deleting challenge: {e}")
        raise HTTPException(status_code=500, detail="Failed to delete challenge")

# WebSocket for real-time features
@app.websocket("/ws/{session_id}/{client_id}")
async def websocket_endpoint(websocket: WebSocket, session_id: str, client_id: str):
    """WebSocket endpoint for real-time collaboration"""
    from websocket import manager
    
    await manager.connect(websocket, session_id, client_id)
    
    try:
        while True:
            # Receive message from client
            data = await websocket.receive_text()
            
            try:
                message = json.loads(data)
                await manager.handle_message(session_id, client_id, message)
            except json.JSONDecodeError:
                logger.error(f"Invalid JSON received from {client_id}")
                continue
                
    except WebSocketDisconnect:
        logger.info(f"WebSocket disconnected for {client_id}")
    except Exception as e:
        logger.error(f"WebSocket error for {client_id}: {e}")
    finally:
        manager.disconnect(session_id, client_id)

# Email preferences endpoints
@app.post("/api/email-preferences", response_model=UserEmailPreferencesResponse)
async def create_email_preferences(preferences: UserEmailPreferencesCreate):
    """Create or update user email preferences"""
    try:
        # Check if user already has preferences
        existing = db.query(UserEmailPreferences).filter(
            UserEmailPreferences.email == preferences.email,
            UserEmailPreferences.domain == preferences.domain
        ).first()

        # Map rating (1-10) to proficiency level
        rating = getattr(preferences, 'rating', None)
        difficulty = getattr(preferences, 'difficulty', None)
        if rating is not None and (difficulty is None or difficulty == ''):
            try:
                r = float(rating)
                if r <= 5:
                    difficulty = 'beginner'
                elif r <= 7.5:
                    difficulty = 'intermediate'
                else:
                    difficulty = 'advanced'
            except Exception:
                difficulty = 'beginner'
        if difficulty is None:
            difficulty = 'beginner'

        if existing:
            # Update existing preferences
            updates = preferences.dict(exclude_unset=True)
            updates['difficulty'] = difficulty
            for field, value in updates.items():
                setattr(existing, field, value)
            existing.updated_at = datetime.now()
            db.commit()
            db.refresh(existing)
            return existing
        else:
            # Create new preferences
            payload = preferences.dict()
            payload['difficulty'] = difficulty
            if 'rating' in payload:
                payload.pop('rating')
            db_preferences = UserEmailPreferences(**payload)
            db.add(db_preferences)
            db.commit()
            db.refresh(db_preferences)
            return db_preferences
            
    except Exception as e:
        logger.error(f"Error creating email preferences: {e}")
        raise HTTPException(status_code=500, detail="Failed to create email preferences")

@app.get("/api/email-preferences/{user_id}", response_model=UserEmailPreferencesResponse)
async def get_email_preferences(user_id: int):
    """Get user email preferences"""
    try:
        preferences = db.query(UserEmailPreferences).filter(
            UserEmailPreferences.user_id == user_id
        ).first()
        
        if not preferences:
            raise HTTPException(status_code=404, detail="Email preferences not found")
        
        return preferences
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting email preferences: {e}")
        raise HTTPException(status_code=500, detail="Failed to get email preferences")

@app.put("/api/email-preferences/{user_id}", response_model=UserEmailPreferencesResponse)
async def update_email_preferences(user_id: int, preferences: UserEmailPreferencesUpdate):
    """Update user email preferences"""
    try:
        db_preferences = db.query(UserEmailPreferences).filter(
            UserEmailPreferences.user_id == user_id
        ).first()
        
        if not db_preferences:
            raise HTTPException(status_code=404, detail="Email preferences not found")
        
        # Update fields
        for field, value in preferences.dict(exclude_unset=True).items():
            setattr(db_preferences, field, value)
        
        db_preferences.updated_at = datetime.now()
        db.commit()
        db.refresh(db_preferences)
        
        return db_preferences
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating email preferences: {e}")
        raise HTTPException(status_code=500, detail="Failed to update email preferences")

@app.delete("/api/email-preferences/{user_id}")
async def delete_email_preferences(user_id: int):
    """Delete user email preferences"""
    try:
        preferences = db.query(UserEmailPreferences).filter(
            UserEmailPreferences.user_id == user_id
        ).first()
        
        if not preferences:
            raise HTTPException(status_code=404, detail="Email preferences not found")
        
        db.delete(preferences)
        db.commit()
        
        return {"message": "Email preferences deleted successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting email preferences: {e}")
        raise HTTPException(status_code=500, detail="Failed to delete email preferences")

# Email logs endpoints
@app.get("/api/email-logs/{user_id}", response_model=List[EmailLogResponse])
async def get_email_logs(user_id: int, limit: int = 10):
    """Get email logs for a user"""
    try:
        logs = db.query(EmailLog).filter(
            EmailLog.user_id == user_id
        ).order_by(EmailLog.sent_at.desc()).limit(limit).all()
        
        return logs
        
    except Exception as e:
        logger.error(f"Error getting email logs: {e}")
        raise HTTPException(status_code=500, detail="Failed to get email logs")

# Manual email sending endpoint (for testing)
@app.post("/api/send-test-email")
async def send_test_email(email: str, name: str, domain: str, difficulty: str):
    """Send a test email (for development/testing)"""
    try:
        success = send_daily_digest(email, name, domain, difficulty)
        
        if success:
            return {"message": "Test email sent successfully"}
        else:
            raise HTTPException(status_code=500, detail="Failed to send test email")
            
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error sending test email: {e}")
        raise HTTPException(status_code=500, detail="Failed to send test email")

# Manual trigger for daily email job (for testing)
@app.post("/api/trigger-daily-emails")
async def trigger_daily_emails():
    """Manually trigger the daily email job (for testing)"""
    try:
        run_daily_email_job()
        return {"message": "Daily email job triggered successfully"}
        
    except Exception as e:
        logger.error(f"Error triggering daily emails: {e}")
        raise HTTPException(status_code=500, detail="Failed to trigger daily emails")

if __name__ == "__main__":
    port = int(os.getenv("PORT", 8000))
    host = os.getenv("HOST", "127.0.0.1")  # Changed from 0.0.0.0 to 127.0.0.1
    debug = os.getenv("DEBUG", "true").lower() == "true"
    
    logger.info(f"Starting CodeCraft Backend on {host}:{port}")
    uvicorn.run(app, host=host, port=port, reload=debug) 