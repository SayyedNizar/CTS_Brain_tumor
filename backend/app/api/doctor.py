from fastapi import APIRouter, Depends

from app.dependencies.auth import require_role
from app.models.user import User, UserRole


router = APIRouter(
    prefix="/doctor",
    tags=["Doctor"]
)


@router.get("/dashboard")
def doctor_dashboard(
    current_doctor: User = Depends(
        require_role(UserRole.DOCTOR)
    )
):
    return {
        "message": "Doctor dashboard",
        "doctor_id": current_doctor.id,
        "doctor_name": current_doctor.full_name,
        "role": current_doctor.role.value
    }