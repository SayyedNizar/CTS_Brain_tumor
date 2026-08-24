from datetime import datetime, timezone
from datetime import datetime, timezone
from typing import Optional

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Request,
    status,
)
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.dependencies.auth import require_role
from app.models.patient import Patient
from app.models.prediction import Prediction
from app.models.user import User, UserRole
from app.services.audit_service import create_audit_log

router = APIRouter(
    prefix="/patients",
    tags=["Patients"],
)

STATUS_BY_CLASS = {
    "glioma": ("Glioma", "critical"),
    "meningioma": ("Meningioma", "warning"),
    "pituitary": ("Pituitary", "warning"),
    "no_tumor": ("Normal", "normal"),
}


def _patient_code(db: Session) -> str:
    count = db.query(Patient).count()
    return f"PT-{1001 + count}"


def _latest_prediction(
    db: Session,
    patient_id: int,
) -> Optional[Prediction]:
    return (
        db.query(Prediction)
        .filter(Prediction.patient_id == patient_id)
        .order_by(Prediction.created_at.desc())
        .first()
    )


def _to_list_item(
    db: Session,
    patient: Patient,
) -> dict:
    total_scans = (
        db.query(Prediction)
        .filter(Prediction.patient_id == patient.id)
        .count()
    )

    latest = _latest_prediction(db, patient.id)

    if latest:
        latest_status, status_tone = STATUS_BY_CLASS.get(
            latest.predicted_class,
            ("Awaiting Review", "watch"),
        )
        last_scan_date = (
            latest.created_at.replace(tzinfo=timezone.utc).isoformat()
        )
    else:
        latest_status = "No Scans Yet"
        status_tone = "watch"
        last_scan_date = ""

    return {
        "id": patient.medical_record_number
        or f"PT-{1000 + patient.id}",
        "name": patient.name,
        "age": patient.age or 0,
        "gender": (patient.gender or "Other").title(),
        "totalScans": total_scans,
        "lastScanDate": last_scan_date,
        "latestStatus": latest_status,
        "statusTone": status_tone,
        "doctorNotes": patient.notes or "",
        "phone": patient.phone or "",
        "symptoms": patient.symptoms or "",
        "referringDoctor": patient.referring_doctor or "",
        "priority": patient.priority or "",
        "createdAt": patient.created_at.replace(tzinfo=timezone.utc).isoformat(),
    }


class PatientCreate(BaseModel):
    name: str
    age: Optional[int] = None
    gender: Optional[str] = None
    phone: Optional[str] = None
    symptoms: Optional[str] = None
    referringDoctor: Optional[str] = None
    priority: Optional[str] = None
    clinicalNotes: Optional[str] = None


class PatientUpdate(BaseModel):
    name: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    phone: Optional[str] = None
    symptoms: Optional[str] = None
    referringDoctor: Optional[str] = None
    priority: Optional[str] = None
    clinicalNotes: Optional[str] = None


def _resolve_patient(
    db: Session,
    identifier: str,
) -> Patient:
    patient = None

    if identifier.isdigit():
        patient = (
            db.query(Patient)
            .filter(Patient.id == int(identifier))
            .first()
        )

    if patient is None:
        patient = (
            db.query(Patient)
            .filter(
                Patient.medical_record_number
                == identifier.upper()
            )
            .first()
        )

    if patient is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient not found",
        )

    return patient


@router.get("")
def list_patients(
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role(UserRole.DOCTOR)
    ),
):
    query = db.query(Patient).filter(
        Patient.is_active.is_(True)
    )

    if search:
        term = f"%{search.lower()}%"
        query = query.filter(
            (Patient.name.ilike(term))
            | (Patient.medical_record_number.ilike(term))
        )

    patients = (
        query.order_by(Patient.created_at.desc()).all()
    )

    return [
        _to_list_item(db, patient)
        for patient in patients
    ]


@router.post("", status_code=status.HTTP_201_CREATED)
def create_patient(
    data: PatientCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role(UserRole.DOCTOR)
    ),
):
    patient = Patient(
        doctor_id=current_user.id,
        name=data.name,
        age=data.age,
        gender=(data.gender or "").lower() or None,
        phone=data.phone,
        symptoms=data.symptoms,
        referring_doctor=data.referringDoctor,
        priority=data.priority,
        notes=data.clinicalNotes,
        medical_record_number=_patient_code(db),
        is_active=True,
        created_at=datetime.now(timezone.utc),
    )

    db.add(patient)
    db.commit()
    db.refresh(patient)

    create_audit_log(
        db=db,
        user=current_user,
        action="PATIENT_CREATED",
        endpoint="/api/v1/patients",
        method="POST",
        status="SUCCESS",
        ip_address=(
            request.client.host
            if request.client
            else None
        ),
        details=f"Patient created | code={patient.medical_record_number}",
    )

    return _to_list_item(db, patient)


@router.get("/{identifier}")
def get_patient(
    identifier: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role(UserRole.DOCTOR)
    ),
):
    patient = _resolve_patient(db, identifier)

    predictions = (
        db.query(Prediction)
        .filter(Prediction.patient_id == patient.id)
        .order_by(Prediction.created_at.desc())
        .all()
    )

    scans = []

    for prediction in predictions:
        probs = prediction.class_probabilities or {}

        scan_status, _ = STATUS_BY_CLASS.get(
            prediction.predicted_class,
            ("Awaiting Review",),
        )

        scans.append({
            "id": f"SCAN-{prediction.id}",
            "predictionId": prediction.id,
            "date": prediction.created_at
            .replace(tzinfo=timezone.utc).isoformat(),
            "status": scan_status,
            "confidence": round(
                prediction.confidence_score * 100
            ),
            "probabilities": {
                "Glioma": probs.get("glioma", 0),
                "Meningioma": probs.get(
                    "meningioma", 0
                ),
                "Pituitary": probs.get(
                    "pituitary", 0
                ),
                "No Tumor": probs.get(
                    "no_tumor", 0
                ),
            },
            "note": prediction.processing_error
            or f"AI classification: {scan_status}.",
            "imagePath": prediction.image_path,
            "maskPath": prediction.segmentation_path,
            "cropPath": prediction.crop_path,
            "heatmapPath": prediction.heatmap_path,
            "tumorAreaPercentage": (
                round(prediction.tumor_area_percentage, 2)
                if prediction.tumor_area_percentage
                is not None
                else None
            ),
            "bbox": prediction.bbox,
            "prescription": {
                "id": prediction.prescription.id,
                "medication": prediction.prescription.medication,
                "dosage": prediction.prescription.dosage,
                "notes": prediction.prescription.notes,
                "createdAt": prediction.prescription.created_at.replace(tzinfo=timezone.utc).isoformat(),
            } if prediction.prescription else None
        })

    prescriptions = []
    for rx in patient.prescriptions:
        prescriptions.append({
            "id": rx.id,
            "predictionId": rx.prediction_id,
            "medication": rx.medication,
            "dosage": rx.dosage,
            "notes": rx.notes,
            "createdAt": rx.created_at.replace(tzinfo=timezone.utc).isoformat(),
            "doctorId": rx.doctor_id
        })

    item = _to_list_item(db, patient)

    return {
        **item,
        "assignedDoctor": (
            patient.doctor.full_name
            if patient.doctor
            else ""
        ),
        "clinicalNotes": patient.notes or "",
        "scans": scans,
        "prescriptions": prescriptions,
    }


@router.patch("/{identifier}")
def update_patient(
    identifier: str,
    data: PatientUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role(UserRole.DOCTOR)
    ),
):
    patient = _resolve_patient(db, identifier)

    updates = {
        "name": data.name,
        "age": data.age,
        "gender": (
            data.gender.lower()
            if data.gender
            else None
        ),
        "phone": data.phone,
        "symptoms": data.symptoms,
        "referring_doctor": data.referringDoctor,
        "priority": data.priority,
        "notes": data.clinicalNotes,
    }

    for field, value in updates.items():
        if value is not None:
            setattr(patient, field, value)

    db.commit()
    db.refresh(patient)

    return _to_list_item(db, patient)


@router.delete("/{identifier}")
def delete_patient(
    identifier: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role(UserRole.DOCTOR)
    ),
):
    patient = _resolve_patient(db, identifier)

    patient.is_active = False
    db.commit()

    return {"success": True}


@router.post('/{identifier}/prescriptions')
def create_prescription(
    identifier: str,
    prescription_data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.DOCTOR))
):
    from app.models.prescription import Prescription
    patient = _resolve_patient(db, identifier)
    
    rx = Prescription(
        patient_id=patient.id,
        doctor_id=current_user.id,
        prediction_id=prescription_data.get('prediction_id'),
        medication=prescription_data.get('medication', ''),
        dosage=prescription_data.get('dosage', ''),
        notes=prescription_data.get('notes', '')
    )
    
    db.add(rx)
    db.commit()
    db.refresh(rx)
    
    return {
        'id': rx.id,
        'predictionId': rx.prediction_id,
        'medication': rx.medication,
        'dosage': rx.dosage,
        'notes': rx.notes,
        'createdAt': rx.created_at.replace(tzinfo=timezone.utc).isoformat(),
        'doctorId': rx.doctor_id
    }





