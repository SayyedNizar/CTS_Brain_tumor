from urllib.parse import urlsplit

from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, DeclarativeBase

from app.core.config import settings


def ensure_database_exists():
    """
    Create the database itself if it does not exist yet
    (MySQL/PostgreSQL). SQLite files are created automatically.

    This runs BEFORE the engine connects to the named database,
    so a fresh machine only needs the server running - the
    backend builds everything else by itself on startup.
    """

    url = settings.DATABASE_URL

    if url.startswith("sqlite"):
        return

    parts = urlsplit(url)

    server_url = (
        f"{parts.scheme}://{parts.netloc}/"
    )

    server_engine = create_engine(
        server_url,
        pool_pre_ping=True
    )

    try:
        with server_engine.connect() as conn:
            conn.execute(
                text(
                    f"CREATE DATABASE IF NOT EXISTS "
                    f"`{parts.path.lstrip('/')}` "
                    f"CHARACTER SET utf8mb4 "
                    f"COLLATE utf8mb4_unicode_ci"
                )
            )
            conn.commit()
    finally:
        server_engine.dispose()


# Make sure the database exists before
# the module-level engine is created.
ensure_database_exists()


engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True
)


SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    autocommit=False
)


class Base(DeclarativeBase):
    pass


def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()
