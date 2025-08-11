from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text
from sqlalchemy.sql import func
from datetime import datetime
from database.database import Base

# Only define SQLAlchemy models if Base is available (not in HTTP mode)
if Base is not None:
    class UserEmailPreferences(Base):
        __tablename__ = 'user_email_preferences'
        
        id = Column(Integer, primary_key=True, index=True)
        user_id = Column(Integer, nullable=False, index=True)
        email = Column(String(255), nullable=False, unique=True, index=True)
        name = Column(String(255), nullable=False)
        domain = Column(String(50), nullable=False)  # 'qea' or 'fullstack'
        difficulty = Column(String(50), nullable=False)  # 'beginner', 'intermediate', 'advanced'
        email_frequency = Column(String(50), default='daily')  # 'daily', 'weekly', 'monthly'
        is_active = Column(Boolean, default=True)
        last_email_sent = Column(DateTime, nullable=True)
        created_at = Column(DateTime, default=func.now())
        updated_at = Column(DateTime, default=func.now(), onupdate=func.now())
        
        def __repr__(self):
            return f"<UserEmailPreferences(id={self.id}, email='{self.email}', domain='{self.domain}', difficulty='{self.difficulty}')>"

    class EmailLog(Base):
        __tablename__ = 'email_logs'
        
        id = Column(Integer, primary_key=True, index=True)
        user_id = Column(Integer, nullable=False, index=True)
        email = Column(String(255), nullable=False)
        subject = Column(String(255), nullable=False)
        content_preview = Column(Text, nullable=True)
        sent_at = Column(DateTime, default=func.now())
        status = Column(String(50), default='sent')  # 'sent', 'failed', 'bounced'
        error_message = Column(Text, nullable=True)
        
        def __repr__(self):
            return f"<EmailLog(id={self.id}, email='{self.email}', status='{self.status}', sent_at='{self.sent_at}')>"
else:
    # Dummy classes for HTTP mode
    class UserEmailPreferences:
        pass
    
    class EmailLog:
        pass

# Pydantic models for API
from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime

class UserEmailPreferencesCreate(BaseModel):
    user_id: int
    email: EmailStr
    name: str
    domain: str
    difficulty: Optional[str] = None
    rating: Optional[float] = None  # 1-10 scale with 0.5 steps
    email_frequency: str = 'daily'
    is_active: bool = True

class UserEmailPreferencesUpdate(BaseModel):
    domain: Optional[str] = None
    difficulty: Optional[str] = None
    rating: Optional[float] = None
    email_frequency: Optional[str] = None
    is_active: Optional[bool] = None

class UserEmailPreferencesResponse(BaseModel):
    id: int
    user_id: int
    email: str
    name: str
    domain: str
    difficulty: str
    email_frequency: str
    is_active: bool
    last_email_sent: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class EmailLogResponse(BaseModel):
    id: int
    user_id: int
    email: str
    subject: str
    content_preview: Optional[str] = None
    sent_at: datetime
    status: str
    error_message: Optional[str] = None
    
    class Config:
        from_attributes = True 