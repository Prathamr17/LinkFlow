
import secrets
import string

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.url import URL

from app.core.redis import redis_client

CHARACTERS = string.ascii_letters + string.digits


def generate_short_code(length=6):

    return ''.join(
        secrets.choice(CHARACTERS)
        for _ in range(length)
    )


def create_short_url(db: Session, original_url: str, user_id: int):

    # Try a maximum of 5 times
    for _ in range(5):

        short_code = generate_short_code()

        # Check whether the code already exists
        existing = db.scalar(
            select(URL.id).where(
                URL.short_code == short_code
            )
        )

        if existing is not None:
            continue

        new_url = URL(
            short_code=short_code,
            original_url=original_url,
            user_id=user_id
        )

        db.add(new_url)

        try:
            db.commit()
            db.refresh(new_url)

            return new_url

        except IntegrityError:
            # Handle a possible concurrent duplicate
            db.rollback()

    raise RuntimeError("Could not generate a unique short code")


def get_url_by_code(
    db: Session,
    short_code: str
):

    cache_key = f"url:{short_code}"

    # 1. Check Redis first
    cached_url = redis_client.get(cache_key)

    if cached_url is not None:
        return cached_url

    # 2. Cache miss: query PostgreSQL
    url_record = db.scalar(
        select(URL).where(
            URL.short_code == short_code
        )
    )

    if url_record is None:
        return None

    # 3. Store destination in Redis for 5 minutes
    redis_client.setex(
        cache_key,
        300,
        url_record.original_url
    )

    return url_record.original_url

def get_user_urls(
    db: Session,
    user_id: int
):
    return db.scalars(
        select(URL)
        .where(URL.user_id == user_id)
        .order_by(URL.created_at.desc())
    ).all()

def delete_user_url(
    db: Session,
    short_code: str,
    user_id: int
) -> bool:

    url_record = db.scalar(
        select(URL).where(
            URL.short_code == short_code,
            URL.user_id == user_id
        )
    )

    if not url_record:
        return False

    db.delete(url_record)
    db.commit()
    redis_client.delete(f"url:{short_code}")

    return True