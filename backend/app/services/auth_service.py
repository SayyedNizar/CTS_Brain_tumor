from typing import Optional

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.user import User
from app.schemas.auth import LoginRequest, TokenResponse

from app.core.security import (
    verify_password,
    create_access_token,
)

from app.services.audit_service import create_audit_log


def login_user(
    db: Session,
    login_data: LoginRequest,
    ip_address: Optional[str] = None,
) -> TokenResponse:

    endpoint = "/api/v1/auth/login"
    method = "POST"

    # ========================================================
    # 1. FIND USER
    # ========================================================

    user = (
        db.query(User)
        .filter(User.email == login_data.email)
        .first()
    )

    # ========================================================
    # 2. USER NOT FOUND
    # ========================================================

    if not user:

        create_audit_log(
            db=db,
            user=None,
            action="LOGIN_FAILED",
            endpoint=endpoint,
            method=method,
            status="FAILED",
            ip_address=ip_address,
            details="Login failed: invalid email or password",
        )

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    # ========================================================
    # 3. INVALID PASSWORD
    # ========================================================

    if not verify_password(
        login_data.password,
        user.password_hash,
    ):

        create_audit_log(
            db=db,
            user=user,
            action="LOGIN_FAILED",
            endpoint=endpoint,
            method=method,
            status="FAILED",
            ip_address=ip_address,
            details="Login failed: invalid email or password",
        )

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    # ========================================================
    # 4. INACTIVE ACCOUNT
    # ========================================================

    if not user.is_active:

        create_audit_log(
            db=db,
            user=user,
            action="LOGIN_FAILED",
            endpoint=endpoint,
            method=method,
            status="FAILED",
            ip_address=ip_address,
            details="Login failed: user account is inactive",
        )

        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is inactive",
        )

    # ========================================================
    # 5. PORTAL CHECK
    #
    # Admin accounts may only sign in on the admin
    # portal; doctor accounts only on the clinician
    # portal. Each portal issues its own token type.
    # ========================================================

    portal = getattr(
        login_data, "portal", "doctor"
    )

    if portal == "admin" and user.role.value != "ADMIN":
        create_audit_log(
            db=db,
            user=user,
            action="LOGIN_FAILED",
            endpoint=endpoint,
            method=method,
            status="FAILED",
            ip_address=ip_address,
            details=(
                "Login failed: admin account required "
                "for the admin portal"
            ),
        )

        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=(
                "This account does not have "
                "admin access"
            ),
        )

    if portal == "doctor" and user.role.value == "ADMIN":
        create_audit_log(
            db=db,
            user=user,
            action="LOGIN_FAILED",
            endpoint=endpoint,
            method=method,
            status="FAILED",
            ip_address=ip_address,
            details=(
                "Login failed: admin accounts must use "
                "the admin login page"
            ),
        )

        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=(
                "Admin accounts must use the "
                "admin login page"
            ),
        )

    # ========================================================
    # 6. GENERATE JWT
    # ========================================================

    access_token, expires_in_seconds = create_access_token(
        user_id=user.id,
        email=user.email,
        role=user.role.value,
        full_name=user.full_name,
        portal=portal,
    )

    # ========================================================
    # 6. AUDIT SUCCESSFUL LOGIN
    # ========================================================

    create_audit_log(
        db=db,
        user=user,
        action="LOGIN_SUCCESS",
        endpoint=endpoint,
        method=method,
        status="SUCCESS",
        ip_address=ip_address,
        details="User logged in successfully",
    )

    # ========================================================
    # 7. RETURN RESPONSE
    # ========================================================

    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        expires_in_seconds=expires_in_seconds,
        user=user,
    )