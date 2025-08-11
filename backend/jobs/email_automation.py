import asyncio
import logging
from datetime import datetime, timedelta
from typing import List, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import create_engine, text
import os
from dotenv import load_dotenv

# Import our services
import sys
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from services.email_content_service import send_daily_digest
from models.user_email_preferences import UserEmailPreferences, EmailLog
from database.database import get_db, create_tables, USE_SUPABASE_HTTP

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('email_automation.log'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

class EmailAutomationJob:
    def __init__(self):
        if not USE_SUPABASE_HTTP:
            create_tables()
        else:
            logger.info("Using Supabase HTTP API - skipping local table creation")
    
    def get_users_for_daily_email(self, db=None) -> List[Dict[str, Any]]:
        """
        Get all active users who should receive daily emails
        """
        if USE_SUPABASE_HTTP:
            # TODO: Implement HTTP API call to get users
            logger.info("HTTP mode: User fetching not implemented yet")
            return []
        
        try:
            today = datetime.now().date()
            query = text("""
                SELECT 
                    uep.id,
                    uep.user_id,
                    uep.email,
                    uep.name,
                    uep.domain,
                    uep.difficulty,
                    uep.email_frequency,
                    uep.last_email_sent
                FROM user_email_preferences uep
                WHERE uep.is_active = true 
                AND uep.email_frequency = 'daily'
                AND (
                    uep.last_email_sent IS NULL 
                    OR DATE(uep.last_email_sent) < :today
                )
            """)
            result = db.execute(query, {"today": today})
            users = []
            for row in result:
                users.append({
                    'id': row.id,
                    'user_id': row.user_id,
                    'email': row.email,
                    'name': row.name,
                    'domain': row.domain,
                    'difficulty': row.difficulty,
                    'email_frequency': row.email_frequency,
                    'last_email_sent': row.last_email_sent
                })
            logger.info(f"Found {len(users)} users for daily email")
            return users
        except Exception as e:
            logger.error(f"Error getting users for daily email: {e}")
            return []
    
    def log_email_sent(self, db, user_id: int, email: str, subject: str, 
                      content_preview: str = None, status: str = 'sent', 
                      error_message: str = None) -> bool:
        if USE_SUPABASE_HTTP:
            # TODO: Implement HTTP API call to log email
            logger.info(f"HTTP mode: Email logged for {email} (not implemented yet)")
            return True
        
        try:
            email_log = EmailLog(
                user_id=user_id,
                email=email,
                subject=subject,
                content_preview=content_preview,
                status=status,
                error_message=error_message
            )
            db.add(email_log)
            db.commit()
            return True
        except Exception as e:
            logger.error(f"Error logging email: {e}")
            db.rollback()
            return False
    
    def update_last_email_sent(self, db, user_pref_id: int) -> bool:
        if USE_SUPABASE_HTTP:
            # TODO: Implement HTTP API call to update last email sent
            logger.info(f"HTTP mode: Last email sent updated for user {user_pref_id} (not implemented yet)")
            return True
        
        try:
            query = text("""
                UPDATE user_email_preferences 
                SET last_email_sent = :now, updated_at = :now
                WHERE id = :user_pref_id
            """)
            db.execute(query, {
                "now": datetime.now(),
                "user_pref_id": user_pref_id
            })
            db.commit()
            return True
        except Exception as e:
            logger.error(f"Error updating last_email_sent: {e}")
            db.rollback()
            return False
    
    async def send_daily_emails(self):
        logger.info("Starting daily email automation job")
        
        if USE_SUPABASE_HTTP:
            logger.info("HTTP mode: Email automation not fully implemented yet")
            # TODO: Implement HTTP API calls for email automation
            return
        
        db = next(get_db())
        try:
            users = self.get_users_for_daily_email(db)

            # If no users, insert a demo preference so we can see an email in tests
            if not users:
                logger.info("No users found — inserting a demo preference for testing if missing")
                demo_email = os.getenv('TEST_EMAIL', 'demo@example.com')
                exists = db.execute(text("SELECT id FROM user_email_preferences WHERE email = :email"), {"email": demo_email}).fetchone()
                if not exists:
                    demo = UserEmailPreferences(
                        user_id=1,
                        email=demo_email,
                        name='Demo User',
                        domain='qea',
                        difficulty='beginner',
                        email_frequency='daily',
                        is_active=True
                    )
                    db.add(demo)
                    db.commit()
                users = self.get_users_for_daily_email(db)

            if not users:
                logger.info("Still no users to send emails to")
                return
            
            success_count = 0
            failure_count = 0
            for user in users:
                try:
                    logger.info(f"Sending email to {user['email']} ({user['name']})")
                    success = send_daily_digest(
                        user_email=user['email'],
                        user_name=user['name'],
                        domain=user['domain'],
                        difficulty=user['difficulty']
                    )
                    if success:
                        self.log_email_sent(
                            db=db,
                            user_id=user['user_id'],
                            email=user['email'],
                            subject=f"CodeCraft Daily Digest - {user['domain'].upper()}",
                            content_preview=f"Daily digest for {user['domain']} at {user['difficulty']} level"
                        )
                        self.update_last_email_sent(db, user['id'])
                        success_count += 1
                        logger.info(f"Email sent successfully to {user['email']}")
                    else:
                        self.log_email_sent(
                            db=db,
                            user_id=user['user_id'],
                            email=user['email'],
                            subject=f"CodeCraft Daily Digest - {user['domain'].upper()}",
                            status='failed',
                            error_message='Email sending failed'
                        )
                        failure_count += 1
                        logger.error(f"Failed to send email to {user['email']}")
                    await asyncio.sleep(1)
                except Exception as e:
                    logger.error(f"Error processing user {user['email']}: {e}")
                    failure_count += 1
                    self.log_email_sent(
                        db=db,
                        user_id=user['user_id'],
                        email=user['email'],
                        subject=f"CodeCraft Daily Digest - {user['domain'].upper()}",
                        status='failed',
                        error_message=str(e)
                    )
            logger.info(f"Email automation completed: {success_count} successful, {failure_count} failed")
        except Exception as e:
            logger.error(f"Error in email automation job: {e}")
        finally:
            if db:
                db.close()
    
    def run_sync(self):
        asyncio.run(self.send_daily_emails())

# Create a singleton instance
email_automation_job = EmailAutomationJob()

def run_daily_email_job():
    logger.info("🕐 Daily email job triggered")
    email_automation_job.run_sync()

if __name__ == "__main__":
    logger.info("Testing email automation job...")
    email_automation_job.run_sync() 