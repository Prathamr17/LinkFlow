from sqlalchemy import select
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.models.user import User
from app.core.security import hash_password

from app.core.security import verify_password


def create_user(
    db: Session,
    email: str,
    password: str
) -> User:

    email = email.lower()

    existing_user = db.scalar(
        select(User).where(User.email == email)
    )

    if existing_user:
        raise ValueError("Email already registered")

    new_user = User(
        email=email,
        hashed_password=hash_password(password)
    )

    db.add(new_user)

    try:
        db.commit()
        db.refresh(new_user)
    except IntegrityError:
        db.rollback()
        raise ValueError("Email already registered")

    return new_user

def authenticate_user(
    db: Session,
    email: str,
    password: str
):
    email = email.lower()

    user = db.scalar(
        select(User).where(User.email == email)
    )

    if not user:
        return None

    if not verify_password(password, user.hashed_password):
        return None

    if not user.is_active:
        return None

    return user