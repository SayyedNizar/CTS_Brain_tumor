# Import all models so Base.metadata sees every table
# and create_all() builds the full schema on startup.

from app.models.user import User, UserRole
from app.models.audit_log import AuditLog
from app.models.patient import Patient
from app.models.uploaded_image import UploadedImage
from app.models.prediction import Prediction
from app.models.report import Report
from app.models.prescription import Prescription
from app.models.batch import BatchScan, BatchScanItem

__all__ = [
    "User",
    "UserRole",
    "AuditLog",
    "Patient",
    "UploadedImage",
    "Prediction",
    "Report",
    "Prescription",
    "BatchScan",
    "BatchScanItem",
]
