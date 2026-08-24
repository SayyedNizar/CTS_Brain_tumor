from datetime import datetime, timezone
from typing import Optional

from sqlalchemy import String, DateTime, ForeignKey, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class BatchScan(Base):
    """A batch upload session (UploadBatchPage) with per-file items."""

    __tablename__ = "batch_scans"

    id: Mapped[int] = mapped_column(
        primary_key=True,
        index=True
    )
    user_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
        index=True
    )
    name: Mapped[Optional[str]] = mapped_column(
        String(255),
        nullable=True
    )
    status: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        default="completed"
    )
    total_files: Mapped[int] = mapped_column(
        default=0,
        nullable=False
    )
    processed_files: Mapped[int] = mapped_column(
        default=0,
        nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    user = relationship("User")
    items = relationship(
        "BatchScanItem",
        back_populates="batch",
        cascade="all, delete-orphan"
    )


class BatchScanItem(Base):
    __tablename__ = "batch_scan_items"

    id: Mapped[int] = mapped_column(
        primary_key=True,
        index=True
    )
    batch_id: Mapped[int] = mapped_column(
        ForeignKey("batch_scans.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    prediction_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("predictions.id", ondelete="SET NULL"),
        nullable=True,
        index=True
    )
    filename: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )
    status: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        default="pending"
    )
    reason: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True
    )
    tumor_detected: Mapped[Optional[bool]] = mapped_column(
        nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    batch = relationship("BatchScan", back_populates="items")
    prediction = relationship("Prediction")
