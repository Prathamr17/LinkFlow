
import secrets
import string

from sqlalchemy import delete, select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from app.core.database import read_database
from app.models.url import URL
from app.models.user import User

from app.core.redis import redis_client

CHARACTERS = string.ascii_letters + string.digits


def generate_short_code(length=6):

    return ''.join(
        secrets.choice(CHARACTERS)
        for _ in range(length)
    )


def create_short_url(db: Session, original_url: str, user_id: int):
    for _ in range(5):
        new_url = db.scalar(
            insert(URL)
            .values(
                short_code=generate_short_code(),
                original_url=original_url,
                user_id=user_id,
            )
            .on_conflict_do_nothing(index_elements=[URL.short_code])
            .returning(URL)
        )
        if new_url is not None:
            db.commit()
            return new_url

    raise RuntimeError("Could not generate a unique short code")


def get_url_by_code(short_code: str) -> str | None:
    cache_key = f"url:{short_code}"

    # 1. Check Redis first
    cached_url = redis_client.get(cache_key)

    if cached_url is not None:
        return cached_url

    # 2. Cache miss: query PostgreSQL
    original_url = read_database(
        lambda db: db.scalar(select(URL.original_url).where(URL.short_code == short_code))
    )

    if original_url is None:
        return None

    # 3. Store destination in Redis for 5 minutes
    redis_client.setex(
        cache_key,
        300,
        original_url
    )

    return original_url

def get_user_urls(
    db: Session,
    user_id: int
) -> list[URL] | None:
    urls = db.scalars(
        select(URL)
        .select_from(User)
        .outerjoin(URL, URL.user_id == User.id)
        .where(User.id == user_id, User.is_active.is_(True))
        .order_by(URL.created_at.desc())
    ).all()
    if not urls:
        return None
    return [url for url in urls if url is not None]

def delete_user_url(
    db: Session,
    short_code: str,
    user_id: int
) -> bool:
    deleted_id = db.scalar(
        delete(URL).where(
            URL.short_code == short_code,
            URL.user_id == user_id,
        ).returning(URL.id)
    )

    if deleted_id is None:
        return False

    db.commit()
    redis_client.delete(f"url:{short_code}")

    return True
