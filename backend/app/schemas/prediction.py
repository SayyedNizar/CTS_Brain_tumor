from typing import Dict, Optional

from pydantic import BaseModel, Field


class OutputImages(BaseModel):
    original: str
    mask: Optional[str] = None
    crop: Optional[str] = None
    heatmap: Optional[str] = None


class PredictionResponse(BaseModel):
    status: str = Field(default="success")
    filename: str
    tumor_detected: bool = False
    tumor_type: Optional[str] = Field(
        default=None,
        description='Tumor type: "glioma" | "meningioma" | "pituitary" | "no_tumor"',
    )
    confidence: Optional[float] = Field(default=None, ge=0.0, le=1.0)
    tumor_area_pixels: int = 0
    tumor_area_percentage: float = 0.0
    images: OutputImages

    # Compatibility fields retained for earlier code/tests.
    predicted_class: Optional[str] = None
    confidence_score: Optional[float] = None
    class_probabilities: Optional[Dict[str, float]] = None
    requires_manual_review: Optional[bool] = None
    gradcam_image_url: Optional[str] = None
    llm_report: Optional[str] = None

