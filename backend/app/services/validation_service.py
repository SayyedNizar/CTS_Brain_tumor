"""
Unified MRI validation + screening pipeline.

Runs the real DL pipeline (CTS_Brain_Tumor) when the
package is available, otherwise falls back to the
heuristic pipeline in ai_service. Both paths return
the same response shape used by the frontend
(MRIValidationResponse in frontend/src/types).
"""

import tempfile
import uuid
from pathlib import Path
from typing import Any, Dict

from app.services import dl_service
from app.services.ai_service import (
    _validate_image_bytes,
    process_mri_pipeline,
)

REJECT_REASON = (
    "Uploaded image does not appear to be a brain MRI."
)


def _image_entry_from_url(url: str | None):
    if not url:
        return None

    return {
        "path": url,
        "filename": url.rsplit("/", 1)[-1],
    }


def _fallback_validation(
    file_bytes: bytes,
    filename: str,
) -> Dict[str, Any]:
    """Shape the heuristic pipeline result like the DL output."""

    result = process_mri_pipeline(
        file_bytes, filename
    )

    tumor_detected = bool(
        result.get("tumor_detected")
    )

    confidence = result.get("confidence") or 0.0
    tumor_type = result.get("tumor_type")

    if tumor_type == "no_tumor":
        tumor_type = None

    images = result.get("images") or {}

    return {
        "status": "success",
        "filename": result.get("filename", filename),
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
                "tumor" if tumor_detected else "no_tumor"
            ),
            "confidence": confidence,
            "probabilities": {
                "tumor": confidence,
                "no_tumor": 1.0 - confidence,
            },
        },
        "tumor_detected": tumor_detected,
        "tumor_type": tumor_type,
        "confidence": confidence,
        "probabilities": None,
        "tumor_area_pixels": result.get(
            "tumor_area_pixels", 0
        ),
        "tumor_area_percentage": result.get(
            "tumor_area_percentage", 0.0
        ),
        "bbox": None,
        "images": {
            "original": _image_entry_from_url(
                images.get("original")
            ),
            "mask": _image_entry_from_url(
                images.get("mask")
            ),
            "crop": _image_entry_from_url(
                images.get("crop")
            ),
        },
    }


def run_validation(
    file_bytes: bytes,
    filename: str,
) -> Dict[str, Any]:
    """
    Validate + screen one MRI. Returns the full
    MRIValidationResponse-shaped dict.
    """

    if not file_bytes:
        raise ValueError("Uploaded file is empty")

    # Normalize DICOM (and any format PIL can read)
    # to RGB before handing the image to the pipeline.
    image = _validate_image_bytes(
        file_bytes, filename
    )

    suffix = (
        Path(filename).suffix.lower()
        if Path(filename).suffix.lower()
        in {".jpg", ".jpeg", ".png", ".bmp"}
        else ".png"
    )

    stem = (
        Path(filename).stem or "scan"
    )[:80]

    temp_path = None
    dl_result = None

    try:
        with tempfile.NamedTemporaryFile(
            prefix=f"{stem}_",
            suffix=suffix,
            delete=False,
        ) as temp:
            image.save(temp, format="PNG"
                       if suffix == ".png" else "JPEG")
            temp_path = temp.name

        dl_result = dl_service.predict(
            temp_path, filename
        )
    finally:
        if temp_path and Path(temp_path).exists():
            temp_path = Path(temp_path)
            # Windows: remove after handles close.
            try:
                temp_path.unlink()
            except OSError:
                pass

    if dl_result is None:
        return _fallback_validation(
            file_bytes, filename
        )

    # ---- Shape the DL result for the API ----

    brain = dl_result.get("brain_mri_validation") or {}
    brain_probs = brain.get("probabilities") or {
        "brain_mri": brain.get("confidence", 0.0),
        "not_brain_mri": 1.0
        - brain.get("confidence", 0.0),
    }

    if not brain.get("is_brain_mri", True):
        return {
            "status": "rejected",
            "filename": filename,
            "reason": dl_result.get(
                "reason", REJECT_REASON
            ),
            "brain_mri_validation": {
                "is_brain_mri": False,
                "label": brain.get(
                    "label", "not_brain_mri"
                ),
                "confidence": brain.get(
                    "confidence", 0.0
                ),
                "probabilities": brain_probs,
            },
            "tumor_detected": None,
            "tumor_type": None,
            "confidence": None,
            "probabilities": None,
            "images": {},
        }

    screening = (
        dl_result.get("tumor_screening") or {}
    )

    screening_probs = screening.get(
        "probabilities"
    )

    if screening_probs is None:
        screen_conf = screening.get("confidence", 0.0)
        screening_probs = {
            "tumor": screen_conf,
            "no_tumor": 1.0 - screen_conf,
        }

    return {
        "status": "success",
        "filename": filename,
        "brain_mri_validation": {
            "is_brain_mri": True,
            "label": brain.get("label", "brain_mri"),
            "confidence": brain.get(
                "confidence", 1.0
            ),
            "probabilities": brain_probs,
        },
        "tumor_screening": {
            "tumor_detected": bool(
                dl_result.get("tumor_detected")
            ),
            "label": screening.get(
                "label",
                "tumor"
                if dl_result.get("tumor_detected")
                else "no_tumor",
            ),
            "confidence": screening.get(
                "confidence", 0.0
            ),
            "probabilities": screening_probs,
        },
        "tumor_detected": dl_result.get(
            "tumor_detected"
        ),
        "tumor_type": dl_result.get("tumor_type"),
        "confidence": dl_result.get("confidence"),
        "probabilities": dl_result.get("probabilities"),
        "tumor_area_pixels": dl_result.get(
            "tumor_area_pixels", 0
        ),
        "tumor_area_percentage": dl_result.get(
            "tumor_area_percentage", 0.0
        ),
        "bbox": dl_result.get("bbox"),
        "images": dl_result.get("images") or {},
    }
