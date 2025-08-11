from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os
from dotenv import load_dotenv

load_dotenv()

# Detect if using Supabase HTTP REST API
USE_SUPABASE_HTTP = False
SUPABASE_REST_URL = None
SUPABASE_API_KEY = (
    os.getenv("SUPABASE_API_KEY") or
    os.getenv("SUPABASE_SERVICE_KEY") or
    os.getenv("NEXT_PUBLIC_SUPABASE_ANON_KEY")
)

raw_url = (
    os.getenv("SUPABASE_DB_URL") or
    os.getenv("SUPABASE_REST_URL") or
    os.getenv("NEXT_PUBLIC_SUPABASE_URL") or
    os.getenv("DATABASE_URL", "sqlite:///./codecraft.db")
)

if raw_url.startswith("https://") or raw_url.startswith("http://"):
    USE_SUPABASE_HTTP = True
    SUPABASE_REST_URL = raw_url.rstrip("/") + "/rest/v1"
    # Set Base to None for HTTP mode
    Base = None
    
    # Dummy functions for HTTP mode
    def get_db():
        # Return None for HTTP mode - not used
        return None
    
    def create_tables():
        # No-op for HTTP mode
        print("✅ Using Supabase HTTP API - no local tables to create")
    
    def drop_tables():
        # No-op for HTTP mode
        print("✅ Using Supabase HTTP API - no local tables to drop")
    
    # Dummy Database class for HTTP mode
    class Database:
        def __init__(self):
            self.engine = None
            self.SessionLocal = None
        def get_session(self):
            return None
        def query(self, model):
            return None
        def add(self, obj):
            return obj
        def commit(self):
            pass
        def rollback(self):
            pass
    db = Database()
    
else:
    # Guard against accidental HTTP URL (Supabase REST URL), which is invalid for SQLAlchemy
    if raw_url.startswith("postgres://"):
        raw_url = raw_url.replace("postgres://", "postgresql+psycopg2://", 1)
    elif raw_url.startswith("postgresql://") and "+psycopg2" not in raw_url:
        raw_url = raw_url.replace("postgresql://", "postgresql+psycopg2://", 1)
    if raw_url.startswith("postgresql+psycopg2://") and "sslmode=" not in raw_url:
        sep = "&" if "?" in raw_url else "?"
        raw_url = f"{raw_url}{sep}sslmode=require"
    DATABASE_URL = raw_url
    is_sqlite = DATABASE_URL.startswith("sqlite")
    engine = create_engine(
        DATABASE_URL,
        pool_pre_ping=True,
        connect_args={"check_same_thread": False} if is_sqlite else {}
    )
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base = declarative_base()

    def get_db():
        db = SessionLocal()
        try:
            yield db
        finally:
            db.close()

    def create_tables():
        from models.user_email_preferences import UserEmailPreferences, EmailLog
        Base.metadata.create_all(bind=engine)
        print("Database tables created successfully")

    def drop_tables():
        Base.metadata.drop_all(bind=engine)
        print("Database tables dropped successfully")

    class Database:
        def __init__(self):
            self.engine = engine
            self.SessionLocal = SessionLocal
        def get_session(self):
            return self.SessionLocal()
        def query(self, model):
            session = self.get_session()
            return session.query(model)
        def add(self, obj):
            session = self.get_session()
            session.add(obj)
            session.commit()
            session.refresh(obj)
            session.close()
            return obj
        def commit(self):
            session = self.get_session()
            session.commit()
            session.close()
        def rollback(self):
            session = self.get_session()
            session.rollback()
            session.close()
    db = Database()

# Expose for other modules
__all__ = [
    "USE_SUPABASE_HTTP",
    "SUPABASE_REST_URL",
    "SUPABASE_API_KEY",
    "db",
    "Base",
    "create_tables",
    "get_db"
] 
