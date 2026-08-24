from typing import Optional
from datetime import datetime
from pydantic import BaseModel


class PrescriptionBase(BaseModel):
    medication: str
    dosage: str
    notes: Optional[str] = None
    prediction_id: Optional[int] = None


class PrescriptionCreate(PrescriptionBase):
    pass


class PrescriptionResponse(PrescriptionBase):
    id: int
    patient_id: int
    doctor_id: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True
