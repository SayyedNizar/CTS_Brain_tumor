from fastapi import FastAPI

from app.core.database import Base, engine
from app.api.auth import router as auth_router
from app.api.admin import router as admin_router
from app.api.doctor import router as doctor_router
from app.models import User, AuditLog


Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="Brain Tumor Detection System",
    description="Backend API for AI-assisted brain tumor detection",
    version="1.0.0"
)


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

@app.get("/")
def root():
    return {
        "message": "Brain Tumor Detection API is running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }