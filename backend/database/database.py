from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os
from dotenv import load_dotenv

load_dotenv()

# Resolve database URL with Supabase support
raw_url = os.getenv("SUPABASE_DB_URL") or os.getenv("DATABASE_URL", "sqlite:///./codecraft.db")

# Guard against accidental HTTP URL (Supabase REST URL), which is invalid for SQLAlchemy
if raw_url.startswith("https://") or raw_url.startswith("http://"):
    raise ValueError(
        "Invalid DATABASE_URL/SUPABASE_DB_URL: looks like an HTTP URL. "
        "Use your Supabase Postgres connection string (postgresql://...) instead."
    )

# Normalize Postgres URL for SQLAlchemy/psycopg2
if raw_url.startswith("postgres://"):
    raw_url = raw_url.replace("postgres://", "postgresql+psycopg2://", 1)
elif raw_url.startswith("postgresql://") and "+psycopg2" not in raw_url:
    raw_url = raw_url.replace("postgresql://", "postgresql+psycopg2://", 1)

# Ensure SSL for Supabase if not specified
if raw_url.startswith("postgresql+psycopg2://") and "sslmode=" not in raw_url:
    sep = "&" if "?" in raw_url else "?"
    raw_url = f"{raw_url}{sep}sslmode=require"

DATABASE_URL = raw_url

# Create engine
is_sqlite = DATABASE_URL.startswith("sqlite")
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    connect_args={"check_same_thread": False} if is_sqlite else {}
)

# Create SessionLocal class
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Create Base class (shared by all models)
Base = declarative_base()


def get_db():
    """
    Dependency to get database session
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def create_tables():
    """
    Create all tables (development/local only). In production with Supabase, 
    run migrations or create tables via SQL instead of auto-creating.
    """
    from models.user_email_preferences import UserEmailPreferences, EmailLog

    Base.metadata.create_all(bind=engine)
    print("Database tables created successfully")


def drop_tables():
    """
    Drop all tables (for testing)
    """
    Base.metadata.drop_all(bind=engine)
    print("Database tables dropped successfully")


# Simple helper database wrapper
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

# Global database instance
db = Database() 