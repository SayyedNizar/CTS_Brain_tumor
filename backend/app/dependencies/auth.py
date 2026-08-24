from typing import Annotated
from app.models.user import UserRole
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import decode_access_token
from app.models.user import User


bearer_scheme = HTTPBearer()


def require_role(required_role: UserRole):

    def role_checker(
        current_user: User = Depends(get_current_user)
    ) -> User:

        if current_user.role != required_role:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient permissions"
            )

        return current_user

    return role_checker

def _check_portal_match(
    payload: dict,
    user: User
) -> None:
    """
    Admin and doctor logins issue separate token
    types. A token from one portal is rejected on
    the other portal's endpoints.
    """

    portal = payload.get("portal", "doctor")
    is_admin = user.role == UserRole.ADMIN

    if is_admin and portal != "admin":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=(
                "This session was created on the "
                "clinician portal. Please sign in "
                "through the admin login page."
            )
        )

    if not is_admin and portal == "admin":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=(
                "This session was created on the "
                "admin portal. Please sign in "
                "through the clinician login page."
            )
        )


def get_current_user(
    credentials: Annotated[
        HTTPAuthorizationCredentials,
        Depends(bearer_scheme)
    ],
    db: Session = Depends(get_db)
) -> User:

    token = credentials.credentials

    payload = decode_access_token(token)

    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token"
        )

    user_id = payload.get("sub")

    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token"
        )

    user = (
        db.query(User)
        .filter(User.id == int(user_id))
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found"
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is inactive"
        )

    _check_portal_match(payload, user)

    return user


optional_bearer_scheme = HTTPBearer(auto_error=False)


def get_optional_user(
    credentials: Annotated[
        HTTPAuthorizationCredentials | None,
        Depends(optional_bearer_scheme)
    ],
    db: Session = Depends(get_db)
) -> User | None:
    """Resolve the user from the token if present, else None."""

    if credentials is None:
        return None

    token = credentials.credentials
    payload = decode_access_token(token)

    if not payload or not payload.get("sub"):
        return None

    user = (
        db.query(User)
        .filter(User.id == int(payload["sub"]))
        .first()
    )

    if not user or not user.is_active:
        return None

    try:
        _check_portal_match(payload, user)
    except HTTPException:
        return None

    return user