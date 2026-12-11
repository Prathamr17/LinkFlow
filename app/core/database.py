
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase

from app.core.config import settings


# Database engine
engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True
)


# Session factory
SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    expire_on_commit=False
)


# Base class for database models
class Base(DeclarativeBase):
    pass


# Database dependency
def get_db():

    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()
