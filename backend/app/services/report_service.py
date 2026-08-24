"""
Report generation service.

Rebuilds a DL-shaped result dict from a stored
prediction, then runs the CTS pipeline's LLM
(Groq) and PDF report generators. The pipeline
folder is imported read-only and never modified.
"""

import os
import sys
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, Optional

from sqlalchemy.orm import Session

from app.core.logging_config import logger
from app.models.prediction import Prediction
from app.models.report import Report
from app.services import dl_service

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
UPLOADS_DIR = PROJECT_ROOT / "uploads"
REPORTS_DIR = UPLOADS_DIR / "reports"
REPORTS_DIR.mkdir(exist_ok=True, parents=True)


def _abs_path(url: Optional[str]) -> Optional[str]:
    """Convert a /uploads/... URL to an absolute path."""

    if not url:
        return None

    relative = url.replace("/uploads/", "", 1)

    absolute = UPLOADS_DIR / relative

    return (
        str(absolute)
        if absolute.exists()
        else None
    )


def _image_entry(url: Optional[str]) -> Optional[dict]:
    absolute = _abs_path(url)

    if not absolute:
        return None

    return {
        "path": absolute,
        "filename": Path(absolute).name,
    }


def result_from_prediction(
    prediction: Prediction,
) -> Dict[str, Any]:
    """
    Rebuild the DL inference result shape that
    llm_report.py / pdf_report.py expect, using
    only data persisted with the prediction.
    """

    probabilities = (
        prediction.class_probabilities or {}
    )

    no_tumor_prob = float(
        probabilities.get("no_tumor", 0.0)
    )

    tumor_detected = (
        prediction.predicted_class
        in {"glioma", "meningioma", "pituitary"}
    )

    screening_confidence = (
        prediction.confidence_score
        if tumor_detected
        else no_tumor_prob
    )

    images = {}

    for key, url in {
        "original": prediction.image_path,
        "mask": prediction.segmentation_path,
        "crop": prediction.crop_path,
        "gradcam": prediction.heatmap_path,
    }.items():
        entry = _image_entry(url)

        if entry:
            images[key] = entry

    if "gradcam" in images:
        images["gradcam_heatmap"] = images[
            "gradcam"
        ]

    return {
        "status": "success",
        "filename": prediction.image_name,
        "brain_mri_validation": {
            "is_brain_mri": True,
            "label": "brain_mri",
            "confidence": 1.0,
            "probabilities": {
                "brain_mri": 1.0,
                "not_brain_mri": 0.0,
            },
        },
        "tumor_screening": {
            "tumor_detected": tumor_detected,
            "label": (
                "tumor"
                if tumor_detected
                else "no_tumor"
            ),
            "confidence": screening_confidence,
            "probabilities": {
                "tumor": 1.0 - no_tumor_prob,
                "no_tumor": no_tumor_prob,
            },
        },
        "tumor_detected": tumor_detected,
        "tumor_type": (
            prediction.predicted_class
            if tumor_detected
            else None
        ),
        "confidence": prediction.confidence_score,
        "probabilities": {
            key: float(value)
            for key, value in probabilities.items()
            if key
            in {"glioma", "meningioma", "pituitary"}
        },
        "tumor_area_pixels": (
            prediction.tumor_area_pixels
        ),
        "tumor_area_percentage": (
            prediction.tumor_area_percentage
        ),
        "bbox": prediction.bbox,
        "images": images,
    }


def _ensure_pipeline_importable() -> bool:
    package_dir = dl_service.find_package_dir()

    if package_dir is None:
        return False

    root = str(package_dir)

    if root not in sys.path:
        sys.path.insert(0, root)

    sys.dont_write_bytecode = True

    return True


def _next_report_number(db: Session) -> str:
    year = datetime.now(timezone.utc).year
    count = db.query(Report).count()

    return f"BR-{year}-{count + 1:05d}"


def generate_report_for_prediction(
    db: Session,
    prediction: Prediction,
    user=None,
) -> Report:
    """
    Generate (or return the existing) PDF report
    for a prediction. Runs the Groq LLM layer when
    GROQ_API_KEY is configured; otherwise the PDF
    uses its deterministic fallback summary.
    """

    existing = (
        db.query(Report)
        .filter(
            Report.prediction_id == prediction.id
        )
        .first()
    )

    if existing:
        return existing

    if not _ensure_pipeline_importable():
        raise RuntimeError(
            "DL pipeline package not found"
        )

    result = result_from_prediction(prediction)

    llm_report: Optional[str] = None

    try:
        from app.core.config import settings

        if settings.GROQ_API_KEY:
            os.environ.setdefault(
                "GROQ_API_KEY",
                settings.GROQ_API_KEY,
            )

        from pipeline.llm_report import (  # type: ignore
            generate_llm_report,
        )

        llm_report = generate_llm_report(result)

        logger.info(
            "LLM report generated | prediction=%s",
            prediction.id,
        )

    except Exception as exc:
        logger.warning(
            "LLM report unavailable "
            "(using PDF fallback) | %s",
            exc,
        )
        llm_report = None

    from pipeline.pdf_report import (  # type: ignore
        generate_pdf_report,
    )

    report_number = _next_report_number(db)

    output_path = (
        REPORTS_DIR
        / f"{report_number}_{uuid.uuid4().hex[:6]}.pdf"
    )

    generate_pdf_report(
        result,
        llm_report=llm_report,
        output_path=str(output_path),
    )

    report = Report(
        prediction_id=prediction.id,
        user_id=prediction.user_id,
        report_number=report_number,
        mri_plane=prediction.mri_plane,
        generation_status="completed",
        pdf_path=(
            f"/uploads/reports/{output_path.name}"
        ),
        notes=(
            llm_report[:6000]
            if llm_report
            else None
        ),
        created_at=datetime.now(timezone.utc),
    )

    db.add(report)
    db.commit()
    db.refresh(report)

    from app.services.audit_service import (
        create_audit_log,
    )

    create_audit_log(
        db=db,
        user=user,
        action="REPORT_GENERATED",
        endpoint="/api/v1/reports",
        method="POST",
        status="SUCCESS",
        details=(
            f"Report {report_number} generated "
            f"for prediction {prediction.id}"
        ),
    )
    report.notes = llm_report
    db.commit()

    return report


def generate_batch_pdf_report(result_dict: Dict[str, Any]) -> str:
    """
    Generate a PDF report directly from an MRIValidationResponse payload
    (for batch scans that aren't saved to the DB).
    """
    if not _ensure_pipeline_importable():
        raise RuntimeError("DL pipeline package not found")

    # Fix image URLs to be absolute paths
    images = result_dict.get("images", {})
    fixed_images = {}
    for key, val in images.items():
        if val and isinstance(val, dict) and "path" in val:
            abs_path = _abs_path(val["path"])
            if abs_path:
                fixed_images[key] = {"path": abs_path, "filename": val.get("filename")}
    
    if "gradcam" in fixed_images:
        fixed_images["gradcam_heatmap"] = fixed_images["gradcam"]

    result_dict["images"] = fixed_images

    # We skip LLM for batch to save time/tokens unless we want it.
    llm_report = None 

    from pipeline.pdf_report import generate_pdf_report

    output_path = REPORTS_DIR / f"BATCH_{uuid.uuid4().hex[:8]}.pdf"

    generate_pdf_report(
        result_dict,
        llm_report=llm_report,
        output_path=output_path,
    )

    if not output_path.exists():
        raise RuntimeError("PDF generation silently failed")

    return f"/uploads/reports/{output_path.name}"
