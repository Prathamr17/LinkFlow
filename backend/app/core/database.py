
from collections.abc import Callable
from typing import TypeVar

from sqlalchemy import create_engine, text
from sqlalchemy.exc import DBAPIError
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.core.config import settings


# Database engine
engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True
)

read_engine = create_engine(
    settings.DATABASE_URL,
    isolation_level="AUTOCOMMIT",
    pool_pre_ping=False,
)

# Session factory
SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    expire_on_commit=False
)

ReadSessionLocal = sessionmaker(bind=read_engine, expire_on_commit=False)
ReadResult = TypeVar("ReadResult")


def warm_write_pool() -> None:
    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))


def read_database(operation: Callable[[Session], ReadResult]) -> ReadResult:
    """Run a database-only read, retrying once on a confirmed disconnect."""
    try:
        with ReadSessionLocal() as db:
            return operation(db)
    except DBAPIError as error:
        if not error.connection_invalidated:
            raise

    with ReadSessionLocal() as db:
        return operation(db)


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
