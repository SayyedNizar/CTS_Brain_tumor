from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.dependencies.auth import require_role
from app.models.patient import Patient
from app.models.prediction import Prediction
from app.models.user import User, UserRole


router = APIRouter(
    prefix="/doctor",
    tags=["Doctor"]
)

STATUS_BY_CLASS = {
    "glioma": ("Glioma", "critical"),
    "meningioma": ("Meningioma", "warning"),
    "pituitary": ("Pituitary", "warning"),
    "no_tumor": ("Normal", "normal"),
}


@router.get("/dashboard")
def doctor_dashboard(
    current_doctor: User = Depends(
        require_role(UserRole.DOCTOR)
    ),
    db: Session = Depends(get_db),
):
    """
    Real dashboard statistics for the clinician
    workspace, computed from patients and predictions.
    """

    total_patients = (
        db.query(Patient)
        .filter(Patient.is_active.is_(True))
        .count()
    )

    total_predictions = (
        db.query(Prediction)
        .filter(Prediction.patient_id.isnot(None))
        .count()
    )

    tumor_detected = (
        db.query(Prediction)
        .filter(Prediction.patient_id.isnot(None))
        .filter(
            Prediction.predicted_class.in_(
                ["glioma", "meningioma", "pituitary"]
            )
        )
        .count()
    )

    no_tumor = (
        db.query(Prediction)
        .filter(Prediction.patient_id.isnot(None))
        .filter(
            Prediction.predicted_class == "no_tumor"
        )
        .count()
    )

    awaiting_review = (
        db.query(Prediction)
        .filter(Prediction.patient_id.isnot(None))
        .filter(
            Prediction.requires_manual_review.is_(True)
        )
        .count()
    )

    average_confidence = (
        db.query(
            func.avg(Prediction.confidence_score)
        )
        .filter(Prediction.patient_id.isnot(None))
        .scalar()
    )

    distribution_rows = (
        db.query(
            Prediction.predicted_class,
            func.count(Prediction.id),
        )
        .filter(Prediction.patient_id.isnot(None))
        .group_by(Prediction.predicted_class)
        .all()
    )

    prediction_distribution = {
        predicted_class: count
        for predicted_class, count in distribution_rows
    }

    recent = (
        db.query(Prediction, Patient)
        .join(
            Patient,
            Prediction.patient_id == Patient.id
        )
        .order_by(Prediction.created_at.desc())
        .limit(10)
        .all()
    )

    recent_analyses = []

    for prediction, patient in recent:
        label, tone = STATUS_BY_CLASS.get(
            prediction.predicted_class,
            ("Awaiting Review", "watch"),
        )

        recent_analyses.append({
            "patient": patient.name
            if patient
            else "Unassigned",
            "patientId": (
                patient.medical_record_number
                if patient
                else None
            ),
            "date": prediction.created_at.replace(tzinfo=timezone.utc).isoformat(),
            "prediction": label,
            "confidence": round(
                prediction.confidence_score * 100
            ),
            "tone": tone,
        })

    # ---------------------------------------------------------
    # NEW EXTENSIONS: Review Priority & Analysis Trend
    # ---------------------------------------------------------

    priority_review = (
        db.query(Prediction)
        .filter(Prediction.patient_id.isnot(None))
        .filter(Prediction.requires_manual_review.is_(True))
        .filter(Prediction.predicted_class != "no_tumor")
        .count()
    )

    standard_review = (
        db.query(Prediction)
        .filter(Prediction.patient_id.isnot(None))
        .filter(Prediction.requires_manual_review.is_(False))
        .filter(Prediction.predicted_class != "no_tumor")
        .count()
    )

    lower_priority = (
        db.query(Prediction)
        .filter(Prediction.patient_id.isnot(None))
        .filter(Prediction.predicted_class == "no_tumor")
        .count()
    )

    today = datetime.now(timezone.utc)
    monday_of_this_week = today - timedelta(days=today.weekday())
    monday_start = monday_of_this_week.replace(hour=0, minute=0, second=0, microsecond=0)
    
    trend_query = (
        db.query(
            func.date(Prediction.created_at).label("day"),
            func.count(Prediction.id)
        )
        .filter(Prediction.patient_id.isnot(None))
        .filter(Prediction.created_at >= monday_start)
        .group_by(func.date(Prediction.created_at))
        .all()
    )
    
    trend_dict = {str(day): count for day, count in trend_query}
    
    analysis_trend = []
    for i in range(7):
        d = (monday_of_this_week + timedelta(days=i)).date()
        analysis_trend.append({
            "date": d.strftime("%a"),
            "fullDate": str(d),
            "count": trend_dict.get(str(d), 0)
        })


    return {
        "doctorName": current_doctor.full_name,
        "totalPatients": total_patients,
        "totalScans": total_predictions,
        "tumorDetected": tumor_detected,
        "noTumor": no_tumor,
        "flaggedScans": tumor_detected,
        "awaitingReview": awaiting_review,
        "averageConfidence": round(
            float(average_confidence or 0.0) * 100,
            1,
        ),
        "predictionDistribution": (
            prediction_distribution
        ),
        "recentAnalyses": recent_analyses,
        "reviewQueue": {
            "priority": priority_review,
            "standard": standard_review,
            "lower": lower_priority
        },
        "analysisTrend": analysis_trend,
    }

@router.get("/list")
def list_doctors(
    current_doctor: User = Depends(
        require_role(UserRole.DOCTOR)
    ),
    db: Session = Depends(get_db),
):
    """
    Returns a list of all active doctors for dropdown selection.
    """
    doctors = (
        db.query(User)
        .filter(User.role == UserRole.DOCTOR)
        .filter(User.is_active.is_(True))
        .all()
    )
    return [
        {"id": doc.id, "name": doc.full_name}
        for doc in doctors
    ]


@router.get('/reviews')
def get_reviews(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.DOCTOR))
):
    from app.models.prediction import Prediction
    from app.models.patient import Patient
    
    scans = (
        db.query(Prediction, Patient)
        .join(Patient, Prediction.patient_id == Patient.id)
        .filter(Prediction.requires_manual_review.is_(True))
        .order_by(Prediction.created_at.desc())
        .all()
    )
    
    results = []
    for prediction, patient in scans:
        results.append({
            'id': prediction.id,
            'patientId': patient.medical_record_number,
            'patientName': patient.name,
            'date': prediction.created_at.replace(tzinfo=timezone.utc).isoformat(),
            'predictedClass': prediction.predicted_class,
            'confidence': prediction.confidence_score,
        })
        
    return results





