import logging
import time
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api.admin import router as admin_router
from app.api.auth import router as auth_router
from app.api.doctor import router as doctor_router
from app.api.predict import router as predict_router
from app.core.database import Base, engine
from app.core.logging_config import (
    logger,
    setup_logging,
)


# ============================================================
# LOGGING
# ============================================================

setup_logging()

# Make Uvicorn logs use the same handlers when possible.
logging.getLogger("uvicorn.access").setLevel(
    logging.INFO
)

logging.getLogger("uvicorn.error").setLevel(
    logging.INFO
)


# ============================================================
# DATABASE INITIALIZATION
# ============================================================

Base.metadata.create_all(
    bind=engine
)


# ============================================================
# FASTAPI APPLICATION
# ============================================================

app = FastAPI(
    title="Brain Tumor Detection System",
    description=(
        "Backend API for AI-assisted "
        "brain tumor detection"
    ),
    version="1.0.0",
)


# ============================================================
# CORS
# ============================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# REQUEST LOGGING MIDDLEWARE
# ============================================================

@app.middleware("http")
async def log_requests(
    request: Request,
    call_next
):
    """
    Log every HTTP request and its response.

    This is an APPLICATION LOG.
    It is intended for developers and system
    administrators, not the admin audit dashboard.
    """

    start_time = time.perf_counter()

    method = request.method
    path = request.url.path

    logger.info(
        "Request started | method=%s | path=%s",
        method,
        path
    )

    try:

        response = await call_next(
            request
        )

        duration_ms = (
            time.perf_counter() - start_time
        ) * 1000

        logger.info(
            "Request completed | "
            "method=%s | path=%s | "
            "status=%s | duration_ms=%.2f",
            method,
            path,
            response.status_code,
            duration_ms
        )

        return response

    except Exception:

        duration_ms = (
            time.perf_counter() - start_time
        ) * 1000

        logger.exception(
            "Request failed | "
            "method=%s | path=%s | "
            "duration_ms=%.2f",
            method,
            path,
            duration_ms
        )

        raise


# ============================================================
# ROUTERS
# ============================================================

app.include_router(
    auth_router,
    prefix="/api/v1"
)

app.include_router(
    admin_router,
    prefix="/api/v1"
)

app.include_router(
    doctor_router,
    prefix="/api/v1"
)

app.include_router(
    predict_router,
    prefix="/api/v1"
)


# ============================================================
# UPLOAD DIRECTORIES
# ============================================================

UPLOADS_DIR = (
    Path(__file__).resolve().parent.parent
    / "uploads"
)

for subdir in [
    "original",
    "masks",
    "crops",
    "heatmaps",
]:

    (
        UPLOADS_DIR / subdir
    ).mkdir(
        exist_ok=True,
        parents=True
    )


# ============================================================
# STATIC UPLOAD FILES
# ============================================================

app.mount(
    "/uploads",
    StaticFiles(
        directory=str(UPLOADS_DIR)
    ),
    name="uploads"
)


# ============================================================
# STARTUP EVENT
# ============================================================

@app.on_event("startup")
async def startup_event():

    logger.info(
        "Brain Tumor Detection API started"
    )

    logger.info(
        "API version=1.0.0"
    )

    logger.info(
        "Upload directory=%s",
        UPLOADS_DIR
    )


# ============================================================
# ROOT ENDPOINT
# ============================================================

@app.get("/")
def root():

    logger.info(
        "Root endpoint accessed"
    )

    return {
        "message":
        "Brain Tumor Detection API is running"
    }


# ============================================================
# HEALTH CHECK
# ============================================================

@app.get("/health")
def health_check():

    logger.debug(
        "Health check requested"
    )

    return {
        "status": "healthy"
    }