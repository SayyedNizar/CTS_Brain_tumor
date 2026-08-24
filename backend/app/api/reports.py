from datetime import timezone
from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status,
    Body,
)
from sqlalchemy.orm import Session
from sqlalchemy.orm import joinedload

from app.core.database import get_db
from app.dependencies.auth import require_role
from app.models.prediction import Prediction
from app.models.report import Report
from app.models.user import User, UserRole
from app.services.report_service import (
    generate_report_for_prediction,
)

router = APIRouter(
    prefix="/reports",
    tags=["Reports"],
)

def _report_row(report: Report) -> dict:
    prediction = report.prediction
    return {
        "id": report.report_number,
        "predictionId": report.prediction_id,
        "reportNumber": report.report_number,
        "generationStatus": report.generation_status,
        "pdfPath": report.pdf_path,
        "llmReport": report.notes,
        "createdAt": report.created_at.replace(tzinfo=timezone.utc).isoformat(),
        
        # Details from prediction
        "fileName": prediction.image_name if prediction else "Unknown",
        "result": "Suspicious" if prediction and prediction.predicted_class != "no_tumor" else "No Tumor Detected",
        "classification": prediction.predicted_class.title() if prediction else "Unknown",
        "confidence": prediction.confidence_score if prediction else 0.0,
        "priority": "Priority Review" if prediction and prediction.requires_manual_review else "Standard Review",
    }

def _get_prediction(
    db: Session,
    prediction_id: int,
) -> Prediction:
    prediction = (
        db.query(Prediction)
        .filter(Prediction.id == prediction_id)
        .first()
    )

    if not prediction:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Prediction not found",
        )

    return prediction

@router.post(
    "/{prediction_id}/generate"
)
def generate_report(
    prediction_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role(UserRole.DOCTOR)
    ),
):
    prediction = _get_prediction(db, prediction_id)
    try:
        report = generate_report_for_prediction(
            db=db,
            prediction=prediction,
            user=current_user,
        )
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(exc),
        ) from exc
    return _report_row(report)

@router.get("/by-prediction/{prediction_id}")
def get_report_for_prediction(
    prediction_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role(UserRole.DOCTOR)
    ),
):
    prediction = _get_prediction(db, prediction_id)
    report = (
        db.query(Report)
        .options(joinedload(Report.prediction))
        .filter(Report.prediction_id == prediction.id)
        .first()
    )
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No report generated yet for this scan",
        )
    return _report_row(report)

@router.get("")
def list_reports(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role(UserRole.DOCTOR)
    ),
):
    reports = (
        db.query(Report)
        .options(joinedload(Report.prediction))
        .order_by(Report.created_at.desc())
        .all()
    )
    return [_report_row(r) for r in reports]

@router.post("/batch/generate")
def generate_batch_report(
    result: dict = Body(...),
    current_user: User = Depends(require_role(UserRole.DOCTOR)),
):
    from app.services.report_service import generate_batch_pdf_report
    try:
        pdf_path = generate_batch_pdf_report(result)
        return {"pdfPath": pdf_path}
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(exc)
        )


