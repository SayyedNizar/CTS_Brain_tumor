from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import hash_password
from app.models.user import User, UserRole
from app.schemas.auth import (
    LoginRequest,
    RegisterRequest,
    TokenResponse,
)
from app.services.auth_service import login_user
from app.services.audit_service import create_audit_log
from app.dependencies.auth import get_current_user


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


@router.post(
    "/register",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED,
)
def register(
    register_data: RegisterRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    """
    Self-service clinician registration.

    Creates a DOCTOR account with default settings
    and returns a JWT so the user is logged in
    immediately after registering.
    """

    ip_address = (
        request.client.host
        if request.client
        else None
    )

    if len(register_data.password) < 6:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password must contain at least 6 characters",
        )

    existing = (
        db.query(User)
        .filter(User.email == register_data.email)
        .first()
    )

    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists",
        )

    user = User(
        email=register_data.email,
        password_hash=hash_password(
            register_data.password
        ),
        full_name=register_data.full_name,
        role=UserRole.DOCTOR,
        is_active=True,
    )

    db.add(user)
    db.flush()

    db.commit()
    db.refresh(user)

    create_audit_log(
        db=db,
        user=user,
        action="USER_REGISTERED",
        endpoint="/api/v1/auth/register",
        method="POST",
        status="SUCCESS",
        ip_address=ip_address,
        details=f"New clinician registered | email={user.email}",
    )

    return login_user(
        db=db,
        login_data=LoginRequest(
            email=register_data.email,
            password=register_data.password,
        ),
        ip_address=ip_address,
    )