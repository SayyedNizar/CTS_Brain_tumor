from fastapi import (
    APIRouter,
    Depends,
    File,
    HTTPException,
    Request,
    UploadFile,
    status,
)

from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.prediction import PredictionResponse
from app.services.ai_service import process_mri_pipeline
from app.services.audit_service import create_audit_log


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
    db: Session = Depends(get_db),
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
        # 3. RUN AI PIPELINE
        # ====================================================

        result = process_mri_pipeline(
            file_bytes,
            file.filename,
        )

        # ====================================================
        # 4. AUDIT SUCCESS
        # ====================================================

        tumor_type = result.get(
            "tumor_type"
        )

        tumor_detected = result.get(
            "tumor_detected"
        )

        details = (
            f"MRI prediction completed | "
            f"filename={file.filename} | "
            f"tumor_detected={tumor_detected} | "
            f"tumor_type={tumor_type}"
        )

        create_audit_log(
            db=db,
            user=None,
            action="MRI_PREDICTION_COMPLETED",
            endpoint=endpoint,
            method=method,
            status="SUCCESS",
            ip_address=ip_address,
            details=details,
        )

        return PredictionResponse(
            **result
        )

    # ========================================================
    # 5. VALIDATION / PIPELINE ERROR
    # ========================================================

    except ValueError as exc:

        create_audit_log(
            db=db,
            user=None,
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
            user=None,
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