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
    )
):
    logs = (
        db.query(AuditLog)
        .order_by(AuditLog.created_at.desc())
        .all()
    )

    return logs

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