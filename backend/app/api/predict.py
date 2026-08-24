from typing import Optional

from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    HTTPException,
    Request,
    UploadFile,
    status,
)

from sqlalchemy.orm import Session

from app.api.validate import persist_result
from app.core.database import get_db
from app.dependencies.auth import get_optional_user
from app.models.user import User
from app.schemas.prediction import PredictionResponse
from app.services.audit_service import create_audit_log
from app.services.validation_service import run_validation

router = APIRouter(
    prefix="/predict",
    tags=["Prediction"],
)


@router.post(
    "",
    response_model=PredictionResponse,
    status_code=status.HTTP_200_OK,
)
async def predict_mri_endpoint(
    request: Request,
    file: UploadFile = File(...),
    patient_id: Optional[str] = Form(None),
    db: Session = Depends(get_db),
    user: Optional[User] = Depends(
        get_optional_user
    ),
) -> PredictionResponse:

    endpoint = "/api/v1/predict"
    method = "POST"

    ip_address = (
        request.client.host
        if request.client
        else None
    )

    # ========================================================
    # 1. VALIDATE FILE
    # ========================================================

    if not file.filename:

        create_audit_log(
            db=db,
            user=None,
            action="MRI_PREDICTION_FAILED",
            endpoint=endpoint,
            method=method,
            status="FAILED",
            ip_address=ip_address,
            details="Prediction failed: no filename provided",
        )

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A file is required for prediction",
        )

    # ========================================================
    # 2. READ FILE
    # ========================================================

    try:

        file_bytes = await file.read()

        # ====================================================
        # 3. RUN VALIDATION + AI PIPELINE
        # ====================================================

        result = run_validation(
            file_bytes,
            file.filename,
        )

        llm_report_text = None
        if result.get("status") == "success":
            try:
                from app.services.report_service import _ensure_pipeline_importable
                if _ensure_pipeline_importable():
                    from app.core.config import settings
                    import os
                    if settings.GROQ_API_KEY:
                        os.environ.setdefault("GROQ_API_KEY", settings.GROQ_API_KEY)
                    from pipeline.llm_report import generate_llm_report
                    llm_report_text = generate_llm_report(result)
            except Exception as e:
                pass

        # Persist the image and prediction.
        persist_result(
            db=db,
            user=user,
            patient_ref=patient_id,
            result=result,
            file_size=len(file_bytes),
            mime_type=file.content_type,
        )

        # ====================================================
        # 4. AUDIT SUCCESS
        # ====================================================

        details = (
            f"MRI prediction completed | "
            f"filename={file.filename} | "
            f"tumor_detected={result.get('tumor_detected')} | "
            f"tumor_type={result.get('tumor_type')}"
        )

        create_audit_log(
            db=db,
            user=user,
            action="MRI_PREDICTION_COMPLETED",
            endpoint=endpoint,
            method=method,
            status="SUCCESS",
            ip_address=ip_address,
            details=details,
        )

        probabilities = (
            result.get("probabilities") or {}
        )

        images = result.get("images") or {}

        screening_probs = (
            result.get("tumor_screening", {})
            or {}
        ).get("probabilities", {})

        return PredictionResponse(
            status=result.get("status", "success"),
            filename=result.get("filename"),
            tumor_detected=bool(
                result.get("tumor_detected")
            ),
            tumor_type=result.get("tumor_type"),
            confidence=result.get("confidence"),
            tumor_area_pixels=result.get(
                "tumor_area_pixels", 0
            ),
            tumor_area_percentage=result.get(
                "tumor_area_percentage", 0.0
            ),
            images={
                "original": (
                    images.get("original") or {}
                ).get("path", ""),
                "mask": (
                    images.get("mask") or {}
                ).get("path"),
                "crop": (
                    images.get("crop") or {}
                ).get("path"),
                "heatmap": (
                    images.get("gradcam") or {}
                ).get("path"),
            },
            predicted_class=(
                result.get("tumor_type") or "no_tumor"
            ),
            confidence_score=result.get("confidence"),
            class_probabilities={
                "glioma": probabilities.get(
                    "glioma", 0.0
                ),
                "meningioma": probabilities.get(
                    "meningioma", 0.0
                ),
                "pituitary": probabilities.get(
                    "pituitary", 0.0
                ),
                "no_tumor": screening_probs.get(
                    "no_tumor", 0.0
                ),
            },
            llm_report=llm_report_text,
            requires_manual_review=(
                (result.get("confidence") or 0.0) < 0.75
            ),
            gradcam_image_url=None,
        )

    # ========================================================
    # 5. VALIDATION / PIPELINE ERROR
    # ========================================================

    except ValueError as exc:

        create_audit_log(
            db=db,
            user=user,
            action="MRI_PREDICTION_FAILED",
            endpoint=endpoint,
            method=method,
            status="FAILED",
            ip_address=ip_address,
            details=(
                f"Prediction validation error | "
                f"filename={file.filename} | "
                f"error={str(exc)}"
            ),
        )

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc

    # ========================================================
    # 6. UNEXPECTED ERROR
    # ========================================================

    except Exception as exc:

        create_audit_log(
            db=db,
            user=user,
            action="MRI_PREDICTION_FAILED",
            endpoint=endpoint,
            method=method,
            status="ERROR",
            ip_address=ip_address,
            details=(
                f"Unexpected prediction error | "
                f"filename={file.filename} | "
                f"error={type(exc).__name__}: {str(exc)}"
            ),
        )

        raise

