from datetime import datetime, timezone
from typing import Optional

from sqlalchemy import (
    String,
    Integer,
    Float,
    DateTime,
    ForeignKey,
    Boolean,
    JSON,
    Text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class TumorType:
    GLIOMA = "glioma"
    MENINGIOMA = "meningioma"
    PITUITARY = "pituitary"
    NO_TUMOR = "no_tumor"


class Prediction(Base):
    __tablename__ = "predictions"

    id: Mapped[int] = mapped_column(
        primary_key=True,
        index=True
    )
    user_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
        index=True
    )
    patient_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("patients.id", ondelete="CASCADE"),
        nullable=True,
        index=True
    )
    image_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("uploaded_images.id", ondelete="SET NULL"),
        nullable=True,
        index=True
    )
    image_name: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )
    image_path: Mapped[Optional[str]] = mapped_column(
        String(512),
        nullable=True
    )
    predicted_class: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        index=True
    )
    confidence_score: Mapped[float] = mapped_column(
        Float,
        nullable=False
    )
    class_probabilities: Mapped[Optional[dict]] = mapped_column(
        JSON,
        nullable=True
    )
    mri_plane: Mapped[Optional[str]] = mapped_column(
        String(20),
        nullable=True
    )
    model_name: Mapped[Optional[str]] = mapped_column(
        String(100),
        nullable=True
    )
    model_version: Mapped[Optional[str]] = mapped_column(
        String(50),
        nullable=True
    )
    processing_status: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        default="completed"
    )
    processing_error: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True
    )
    segmentation_path: Mapped[Optional[str]] = mapped_column(
        String(512),
        nullable=True
    )
    heatmap_path: Mapped[Optional[str]] = mapped_column(
        String(512),
        nullable=True
    )
    crop_path: Mapped[Optional[str]] = mapped_column(
        String(512),
        nullable=True
    )
    tumor_area_pixels: Mapped[Optional[int]] = mapped_column(
        Integer,
        nullable=True
    )
    tumor_area_percentage: Mapped[Optional[float]] = mapped_column(
        Float,
        nullable=True
    )
    bbox: Mapped[Optional[dict]] = mapped_column(
        JSON,
        nullable=True
    )
    requires_manual_review: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=False
    )
    processing_time_ms: Mapped[Optional[int]] = mapped_column(
        Integer,
        nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
        index=True
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    user = relationship("User")
    patient = relationship("Patient", back_populates="predictions")
    image = relationship("UploadedImage")
    report = relationship(
        "Report",
        back_populates="prediction",
        uselist=False,
        cascade="all, delete-orphan"
    )
    prescription = relationship(
        "Prescription",
        back_populates="prediction",
        uselist=False,
        cascade="all, delete-orphan"
    )
