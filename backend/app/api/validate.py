from typing import List, Optional

from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    Request,
    UploadFile,
)
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.dependencies.auth import get_optional_user
from app.models.batch import BatchScan, BatchScanItem
from app.models.patient import Patient
from app.models.prediction import Prediction
from app.models.uploaded_image import UploadedImage
from app.models.user import User
from app.services.audit_service import create_audit_log
from app.services.validation_service import run_validation

router = APIRouter(
    prefix="/validate",
    tags=["Validation & Screening"],
)


def _resolve_patient_id(
    db: Session,
    patient_ref: Optional[str],
) -> Optional[int]:
    if not patient_ref:
        return None

    patient = (
        db.query(Patient)
        .filter(
            Patient.medical_record_number
            == patient_ref.upper()
        )
        .first()
    )

    if patient is None and patient_ref.isdigit():
        patient = (
            db.query(Patient)
            .filter(Patient.id == int(patient_ref))
            .first()
        )

    return patient.id if patient else None


def persist_result(
    db: Session,
    user: Optional[User],
    patient_ref: Optional[str],
    result: dict,
    file_size: Optional[int],
    mime_type: Optional[str],
) -> Optional[Prediction]:
    """Store the uploaded image and (on success) the prediction."""

    patient_id = _resolve_patient_id(
        db, patient_ref
    )

    user_id = user.id if user else None

    images = result.get("images") or {}

    original_entry = images.get("original") or {}
    mask_entry = images.get("mask") or {}
    crop_entry = images.get("crop") or {}
    heatmap_entry = images.get("gradcam") or {}

    success = result.get("status") == "success"

    uploaded = UploadedImage(
        user_id=user_id,
        patient_id=patient_id,
        file_name=result.get("filename", "scan"),
        file_path=original_entry.get("path", ""),
        file_size=file_size,
        mime_type=mime_type,
        status=(
            "analyzed" if success else "failed"
        ),
    )

    db.add(uploaded)
    db.flush()

    if not success:
        db.commit()
        return None

    tumor_detected = bool(
        result.get("tumor_detected")
    )

    probabilities = result.get("probabilities")

    if probabilities is None:
        probabilities = {
            "glioma": 0.0,
            "meningioma": 0.0,
            "pituitary": 0.0,
        }

    screening = result.get("tumor_screening") or {}

    probabilities = {
        **{
            key: float(value)
            for key, value in probabilities.items()
        },
        "no_tumor": float(
            screening.get(
                "probabilities", {}
            ).get("no_tumor", 0.0)
        ),
    }

    confidence = result.get("confidence")

    if confidence is None:
        confidence = screening.get(
            "confidence", 0.0
        )

    prediction = Prediction(
        user_id=user_id,
        patient_id=patient_id,
        image_id=uploaded.id,
        image_name=result.get("filename", "scan"),
        image_path=original_entry.get("path"),
        predicted_class=(
            result.get("tumor_type")
            or "no_tumor"
        ),
        confidence_score=float(confidence),
        class_probabilities=probabilities,
        model_name="CTS Brain Tumor Pipeline",
        model_version="1.0.0",
        processing_status="completed",
        segmentation_path=mask_entry.get("path"),
        crop_path=crop_entry.get("path"),
        heatmap_path=heatmap_entry.get("path"),
        tumor_area_pixels=result.get(
            "tumor_area_pixels"
        ),
        tumor_area_percentage=result.get(
            "tumor_area_percentage"
        ),
        bbox=result.get("bbox"),
        requires_manual_review=(
            float(confidence) < 0.75
        ),
    )

    db.add(prediction)
    db.commit()
    db.refresh(prediction)

    return prediction


@router.post("")
async def validate_mri(
    request: Request,
    file: UploadFile = File(...),
    patient_id: Optional[str] = Form(None),
    db: Session = Depends(get_db),
    user: Optional[User] = Depends(
        get_optional_user
    ),
):
    """
    Validate that a file is a brain MRI, screen it
    for tumors, and classify any tumor found.

    Matches the frontend MRIValidationResponse type.
    """

    file_bytes = await file.read()

    result = run_validation(
        file_bytes, file.filename or "scan"
    )

    persist_result(
        db=db,
        user=user,
        patient_ref=patient_id,
        result=result,
        file_size=len(file_bytes),
        mime_type=file.content_type,
    )

    create_audit_log(
        db=db,
        user=user,
        action="MRI_VALIDATION_COMPLETED",
        endpoint="/api/v1/validate",
        method="POST",
        status=(
            "SUCCESS"
            if result.get("status") == "success"
            else "REJECTED"
        ),
        ip_address=(
            request.client.host
            if request.client
            else None
        ),
        details=(
            f"filename={result.get('filename')} | "
            f"status={result.get('status')} | "
            f"tumor={result.get('tumor_detected')}"
        ),
    )

    return result


@router.post("/batch")
async def validate_batch(
    request: Request,
    files: List[UploadFile] = File(...),
    name: Optional[str] = Form(None),
    patient_id: Optional[str] = Form(None),
    db: Session = Depends(get_db),
    user: Optional[User] = Depends(
        get_optional_user
    ),
):
    """
    Validate and screen multiple MRIs. Each file is
    processed independently; per-file outcomes are
    persisted as batch items.
    """

    batch = BatchScan(
        user_id=user.id if user else None,
        name=name or "Batch Scan",
        status="completed",
        total_files=len(files),
    )

    db.add(batch)
    db.flush()

    results = []
    processed = 0

    for upload in files:
        file_bytes = await upload.read()

        try:
            result = run_validation(
                file_bytes,
                upload.filename or "scan",
            )
        except ValueError as exc:
            result = {
                "status": "rejected",
                "filename": upload.filename,
                "reason": str(exc),
                "brain_mri_validation": None,
                "tumor_detected": None,
                "tumor_type": None,
                "confidence": None,
                "probabilities": None,
                "images": {},
            }

        prediction = persist_result(
            db=db,
            user=user,
            patient_ref=patient_id,
            result=result,
            file_size=len(file_bytes),
            mime_type=upload.content_type,
        )

        success = (
            result.get("status") == "success"
        )

        if success:
            processed += 1

        db.add(BatchScanItem(
            batch_id=batch.id,
            prediction_id=(
                prediction.id
                if prediction
                else None
            ),
            filename=result.get(
                "filename", "scan"
            ),
            status=(
                "analyzed"
                if success
                else "rejected"
            ),
            reason=result.get("reason"),
            tumor_detected=result.get(
                "tumor_detected"
            ),
        ))

        results.append(result)

    batch.processed_files = processed
    db.commit()

    create_audit_log(
        db=db,
        user=user,
        action="MRI_BATCH_COMPLETED",
        endpoint="/api/v1/validate/batch",
        method="POST",
        status="SUCCESS",
        ip_address=(
            request.client.host
            if request.client
            else None
        ),
        details=(
            f"batch_id={batch.id} | "
            f"total={batch.total_files} | "
            f"processed={processed}"
        ),
    )

    return {
        "batchId": batch.id,
        "total": batch.total_files,
        "processed": processed,
        "results": results,
    }
