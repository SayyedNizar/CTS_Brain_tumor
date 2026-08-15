from datetime import datetime, timezone
from typing import Optional

from sqlalchemy import String, DateTime, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id: Mapped[int] = mapped_column(
        primary_key=True,
        index=True
    )

    user_id: Mapped[Optional[int]] = mapped_column(
        nullable=True,
        index=True
    )

    user_email: Mapped[Optional[str]] = mapped_column(
        String(255),
        nullable=True
    )

    user_role: Mapped[Optional[str]] = mapped_column(
        String(50),
        nullable=True
    )

    action: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    endpoint: Mapped[Optional[str]] = mapped_column(
        String(255),
        nullable=True
    )

    method: Mapped[Optional[str]] = mapped_column(
        String(20),
        nullable=True
    )

    status: Mapped[str] = mapped_column(
        String(30),
        nullable=False
    )

    ip_address: Mapped[Optional[str]] = mapped_column(
        String(100),
        nullable=True
    )

    details: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
        index=True
    )