from sqlalchemy.orm import Session

from app.models.audit_log import AuditLog
from app.models.user import User


def create_audit_log(
    db: Session,
    user: User | None,
    action: str,
    endpoint: str | None = None,
    method: str | None = None,
    status: str = "SUCCESS",
    ip_address: str | None = None,
    details: str | None = None
):
    log = AuditLog(
        user_id=user.id if user else None,
        user_email=user.email if user else None,
        user_role=user.role.value if user else None,
        action=action,
        endpoint=endpoint,
        method=method,
        status=status,
        ip_address=ip_address,
        details=details
    )

    db.add(log)
    db.commit()