from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.auth import LoginRequest, TokenResponse
from app.services.auth_service import login_user
from app.dependencies.auth import get_current_user
from app.models.user import User


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"],
)


@router.post(
    "/login",
    response_model=TokenResponse,
)
def login(
    login_data: LoginRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    """
    Authenticate a user and create a JWT.

    A security audit entry is created for both
    successful and failed login attempts.
    """

    ip_address = (
        request.client.host
        if request.client
        else None
    )

    return login_user(
        db=db,
        login_data=login_data,
        ip_address=ip_address,
    )


@router.get("/me")
def get_me(
    current_user: User = Depends(get_current_user),
):
    return current_user