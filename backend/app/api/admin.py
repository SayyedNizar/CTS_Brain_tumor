from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.services.audit_service import create_audit_log
from app.core.database import get_db
from app.core.security import hash_password
from app.dependencies.auth import require_role
from app.models.user import User, UserRole
from app.schemas.user import DoctorCreate, UserResponse
from app.models.audit_log import AuditLog

router = APIRouter(
    prefix="/admin",
    tags=["Admin"]
)

@router.get("/logs")
def get_all_logs(
    db: Session = Depends(get_db),
    current_admin: User = Depends(
        require_role(UserRole.ADMIN)
    ),
):
    logs = (
        db.query(AuditLog)
        .order_by(AuditLog.created_at.desc())
        .limit(500)
        .all()
    )

    return [
        {
            "id": f"AUD{log.id:03d}",
            "timestamp": log.created_at.replace(tzinfo=timezone.utc).isoformat(),
            "user": log.user_email or "System",
            "role": (
                "Admin"
                if log.user_role == "ADMIN"
                else "Clinician"
                if log.user_role == "DOCTOR"
                else (log.user_role or "System")
            ),
            "action": (
                log.action.replace("_", " ")
                .title()
            ),
            "caseId": "",
            "details": log.details or "",
            "status": (
                "Success"
                if log.status == "SUCCESS"
                else "Warning"
            ),
        }
        for log in logs
    ]

@router.post(
    "/doctors",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
def create_doctor(
    doctor_data: DoctorCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(
        require_role(UserRole.ADMIN)
    )
):

    # Check whether email already exists
    existing_user = (
        db.query(User)
        .filter(User.email == doctor_data.email)
        .first()
    )

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A user with this email already exists"
        )

    # Create doctor
    doctor = User(
        email=doctor_data.email,
        password_hash=hash_password(doctor_data.password),
        full_name=doctor_data.full_name,
        role=UserRole.DOCTOR,
        is_active=True
    )

    db.add(doctor)
    db.commit()
    db.refresh(doctor)    
    create_audit_log(
    db=db,
    user=current_admin,
    action="CREATE_DOCTOR",
    endpoint="/api/v1/admin/doctors",
    method="POST",
    status="SUCCESS",
    details=f"Created doctor account for {doctor.email}"
)

    return doctor


# ============================================================
# SHAPING HELPERS
# ============================================================

from datetime import datetime  # noqa: E402

from app.models.patient import Patient  # noqa: E402
from app.models.prediction import Prediction  # noqa: E402
from app.models.report import Report  # noqa: E402

CLASS_LABEL = {
    "glioma": "Glioma",
    "meningioma": "Meningioma",
    "pituitary": "Pituitary",
    "no_tumor": "No Tumor Detected",
}

DATE_FORMAT = "%d %b %Y"


def _format_date(value: datetime) -> str:
    return value.strftime(DATE_FORMAT)


def _user_to_row(user: User) -> dict:
    return {
        "id": f"USR{user.id:03d}",
        "name": user.full_name,
        "email": user.email,
        "role": (
            "Admin"
            if user.role == UserRole.ADMIN
            else "Clinician"
        ),
        "status": (
            "Active"
            if user.is_active
            else "Inactive"
        ),
        "joined": _format_date(user.created_at),
    }


def _priority_for(predicted_class: str) -> str:
    if predicted_class in {
        "glioma",
        "meningioma",
        "pituitary",
    }:
        return "Priority Review"

    return "Standard Review"


def _case_to_row(
    prediction: Prediction,
    uploader: User | None,
) -> dict:
    label = CLASS_LABEL.get(
        prediction.predicted_class,
        "Awaiting Review",
    )

    confidence = round(
        prediction.confidence_score * 100
    )

    priority = _priority_for(
        prediction.predicted_class
    )

    if prediction.requires_manual_review:
        case_status = "Pending Review"
    elif prediction.processing_status == "completed":
        case_status = "Reviewed"
    else:
        case_status = "Processing"

    return {
        "id": f"MRI{prediction.id:03d}",
        "fileName": prediction.image_name,
        "result": label,
        "classification": label,
        "confidence": confidence,
        "priority": priority,
        "status": case_status,
        "uploadedBy": (
            uploader.full_name
            if uploader
            else "Unknown"
        ),
        "date": _format_date(
            prediction.created_at
        ),
    }


# ============================================================
# ADMIN DASHBOARD STATISTICS
# ============================================================

@router.get("/stats")
def admin_stats(
    db: Session = Depends(get_db),
    current_admin: User = Depends(
        require_role(UserRole.ADMIN)
    ),
):
    total_users = db.query(User).filter(User.id != 1).count()
    active_users = (
        db.query(User)
        .filter(User.id != 1)
        .filter(User.is_active.is_(True))
        .count()
    )
    clinicians = (
        db.query(User)
        .filter(User.role == UserRole.DOCTOR)
        .count()
    )
    total_patients = (
        db.query(Patient)
        .filter(Patient.is_active.is_(True))
        .count()
    )
    total_scans = db.query(Prediction).count()
    tumor_detected = (
        db.query(Prediction)
        .filter(
            Prediction.predicted_class.in_(
                ["glioma", "meningioma", "pituitary"]
            )
        )
        .count()
    )
    pending_review = (
        db.query(Prediction)
        .filter(
            Prediction.requires_manual_review.is_(True)
        )
        .count()
    )
    total_reports = db.query(Report).count()

    return {
        "totalUsers": total_users,
        "activeUsers": active_users,
        "clinicians": clinicians,
        "totalPatients": total_patients,
        "totalScans": total_scans,
        "tumorDetected": tumor_detected,
        "pendingReview": pending_review,
        "totalReports": total_reports,
    }


# ============================================================
# USER MANAGEMENT
# ============================================================

@router.get("/users")
def list_users(
    db: Session = Depends(get_db),
    current_admin: User = Depends(
        require_role(UserRole.ADMIN)
    ),
):
    users = (
        db.query(User)
        .filter(User.id != 1)
        .order_by(User.created_at.desc())
        .all()
    )

    return [_user_to_row(user) for user in users]


@router.patch("/users/{user_id}/status")
def toggle_user_status(
    user_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(
        require_role(UserRole.ADMIN)
    ),
):
    user = (
        db.query(User)
        .filter(User.id == user_id)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    if user.id == current_admin.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot deactivate your own account",
        )

    user.is_active = not user.is_active
    db.commit()
    db.refresh(user)

    create_audit_log(
        db=db,
        user=current_admin,
        action="USER_STATUS_CHANGED",
        endpoint=f"/api/v1/admin/users/{user_id}/status",
        method="PATCH",
        status="SUCCESS",
        details=(
            f"{user.email} set to "
            f"{'Active' if user.is_active else 'Inactive'}"
        ),
    )

    return _user_to_row(user)


@router.patch("/users/{user_id}/role")
def toggle_user_role(
    user_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(
        require_role(UserRole.ADMIN)
    ),
):
    user = (
        db.query(User)
        .filter(User.id == user_id)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    if user.id == current_admin.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot change your own role",
        )

    user.role = (
        UserRole.DOCTOR
        if user.role == UserRole.ADMIN
        else UserRole.ADMIN
    )
    db.commit()
    db.refresh(user)

    create_audit_log(
        db=db,
        user=current_admin,
        action="USER_ROLE_CHANGED",
        endpoint=f"/api/v1/admin/users/{user_id}/role",
        method="PATCH",
        status="SUCCESS",
        details=(
            f"{user.email} role set to {user.role.value}"
        ),
    )

    return _user_to_row(user)


@router.delete("/users/{user_id}")
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(
        require_role(UserRole.ADMIN)
    ),
):
    user = (
        db.query(User)
        .filter(User.id == user_id)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    if user.id == current_admin.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot delete your own account",
        )

    db.delete(user)
    db.commit()

    create_audit_log(
        db=db,
        user=current_admin,
        action="USER_DELETED",
        endpoint=f"/api/v1/admin/users/{user_id}",
        method="DELETE",
        status="SUCCESS",
        details=f"Deleted account {user.email}",
    )

    return {"message": "User deleted successfully"}


# ============================================================
# CASE MANAGEMENT & REPORTS
# ============================================================

def _prediction_rows(db: Session) -> list[dict]:
    rows = (
        db.query(Prediction, User)
        .join(
            User,
            Prediction.user_id == User.id,
            isouter=True,
        )
        .order_by(Prediction.created_at.desc())
        .all()
    )

    return [
        _case_to_row(prediction, user)
        for prediction, user in rows
    ]


@router.get("/cases")
def list_cases(
    db: Session = Depends(get_db),
    current_admin: User = Depends(
        require_role(UserRole.ADMIN)
    ),
):
    return _prediction_rows(db)


@router.get("/reports")
def list_reports(
    db: Session = Depends(get_db),
    current_admin: User = Depends(
        require_role(UserRole.ADMIN)
    ),
):
    return _prediction_rows(db)


