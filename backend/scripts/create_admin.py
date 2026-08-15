import os

from app.core.database import SessionLocal
from app.core.security import hash_password
from app.models.user import User, UserRole


def create_admin():
    db = SessionLocal()

    try:
        admin_email = os.getenv("ADMIN_EMAIL", "admin@braintumor.com")
        admin_password = os.getenv("ADMIN_PASSWORD")

        if not admin_password:
            raise RuntimeError(
                "ADMIN_PASSWORD environment variable is not set"
            )

        existing_admin = (
            db.query(User)
            .filter(User.email == admin_email)
            .first()
        )

        if existing_admin:
            print(f"Admin already exists: {admin_email}")
            return

        admin = User(
            email=admin_email,
            password_hash=hash_password(admin_password),
            full_name="System Administrator",
            role=UserRole.ADMIN,
            is_active=True,
        )

        db.add(admin)
        db.commit()
        db.refresh(admin)

        print("Admin created successfully.")
        print(f"Email: {admin_email}")

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    create_admin()