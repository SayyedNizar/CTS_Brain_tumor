from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.user import User
from app.schemas.auth import LoginRequest, TokenResponse

from app.core.security import (
    verify_password,
    create_access_token
)


def login_user(
    db: Session,
    login_data: LoginRequest
) -> TokenResponse:

    # 1. Find user
    user = (
        db.query(User)
        .filter(User.email == login_data.email)
        .first()
    )

    # 2. Check credentials
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    if not verify_password(
        login_data.password,
        user.password_hash
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    # 3. Check account status
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is inactive"
        )

    # 4. Generate JWT
    access_token, expires_in_seconds = create_access_token(
        user_id=user.id,
        email=user.email,
        role=user.role.value,
        full_name=user.full_name
    )

    # 5. Return response
    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        expires_in_seconds=expires_in_seconds,
        user=user
    )