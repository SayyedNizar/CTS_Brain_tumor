from typing import Optional

from sqlalchemy.orm import Session

from app.models.audit_log import AuditLog
from app.models.user import User


def create_audit_log(
    db: Session,
    user: Optional[User],
    action: str,
    endpoint: Optional[str] = None,
    method: Optional[str] = None,
    status: str = "SUCCESS",
    ip_address: Optional[str] = None,
    details: Optional[str] = None,
) -> AuditLog:
    """
    Create and persist an audit log entry.

    Audit logs are intended for security, accountability,
    and administrator review.

    Important:
    - Never store passwords.
    - Never store JWT access tokens.
    - Never store uploaded MRI image bytes.
    """

    log = AuditLog(
        user_id=user.id if user else None,
        user_email=user.email if user else None,
        user_role=user.role.value if user else None,
        action=action,
        endpoint=endpoint,
        method=method,
        status=status,
        ip_address=ip_address,
        details=details,
    )

    db.add(log)
    db.commit()
    db.refresh(log)

    return log