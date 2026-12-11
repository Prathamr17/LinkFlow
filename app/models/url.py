
from datetime import datetime
from sqlalchemy import ForeignKey

from sqlalchemy import (
    String,
    Text,
    Integer,
    DateTime,
    func
)

from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base

class URL(Base):

    __tablename__ = "urls"

    id: Mapped[int] = mapped_column(
        primary_key=True,
        index=True
    )

    short_code: Mapped[str] = mapped_column(
        String(6),
        unique=True,
        index=True,
        nullable=False
    )

    original_url: Mapped[str] = mapped_column(
        Text,
        nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    expires_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True
    )

    click_count: Mapped[int] = mapped_column(
        Integer,
        default=0,
        server_default="0",
        nullable=False
    )

    user_id: Mapped[int | None] = mapped_column(
        ForeignKey("users.id"),
        nullable=True,
        index=True
    )
