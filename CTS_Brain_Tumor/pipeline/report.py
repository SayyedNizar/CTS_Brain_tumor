
import os


def generate_grounded_report(result):
    """
    Generate a deterministic, grounded brain MRI screening report.

    The report uses ONLY information already produced by the
    DL/XAI pipeline. It does not generate new medical findings.
    """

    if not isinstance(result, dict):
        raise ValueError("result must be a dictionary")

    if result.get("status") != "success":
        return (
            "BRAIN MRI AI SCREENING REPORT\n"
            "\n"
            "Unable to generate report because the "
            "inference pipeline was not successful."
        )

    validation = result.get(
        "brain_mri_validation", {}
    )

    screening = result.get(
        "tumor_screening", {}
    )

    tumor_detected = result.get(
        "tumor_detected",
        False
    )

    tumor_type = result.get(
        "tumor_type"
    )

    confidence = result.get(
        "confidence"
    )

    tumor_area_pixels = result.get(
        "tumor_area_pixels"
    )

    tumor_area_percentage = result.get(
        "tumor_area_percentage"
    )

    bbox = result.get(
        "bbox"
    )

    images = result.get(
        "images",
        {}
    )

    filename = result.get(
        "filename",
        "Unknown"
    )

    # -----------------------------------------------------
    # Helper functions
    # -----------------------------------------------------

    def format_percent(value):
        if value is None:
            return "Not available"

        return f"{float(value) * 100:.2f}%"

    def format_number(value):
        if value is None:
            return "Not available"

        return f"{float(value):.2f}"

    # -----------------------------------------------------
    # MRI validation
    # -----------------------------------------------------

    is_brain_mri = validation.get(
        "is_brain_mri"
    )

    validation_confidence = validation.get(
        "confidence"
    )

    if is_brain_mri is True:
        validation_text = "Brain MRI detected."
    elif is_brain_mri is False:
        validation_text = "Input was not classified as a brain MRI."
    else:
        validation_text = "MRI validation result unavailable."

    # -----------------------------------------------------
    # Tumor screening
    # -----------------------------------------------------

    screening_confidence = screening.get(
        "confidence"
    )

    if tumor_detected:
        tumor_screening_text = "Tumor detected."
    else:
        tumor_screening_text = "No tumor detected."

    # -----------------------------------------------------
    # Classification
    # -----------------------------------------------------

    if tumor_detected and tumor_type:
        classification_text = (
            f"Predicted tumor type: {tumor_type.capitalize()}."
        )

        if confidence is not None:
            classification_text += (
                f" Model confidence: "
                f"{float(confidence) * 100:.2f}%."
            )
    else:
        classification_text = (
            "Tumor classification was not performed "
            "or no tumor was detected."
        )

    # -----------------------------------------------------
    # Segmentation
    # -----------------------------------------------------

    if tumor_area_pixels is not None:
        area_pixels_text = (
            f"{tumor_area_pixels} pixels"
        )
    else:
        area_pixels_text = "Not available"

    if tumor_area_percentage is not None:
        area_percentage_text = (
            f"{float(tumor_area_percentage):.2f}%"
        )
    else:
        area_percentage_text = "Not available"

    # -----------------------------------------------------
    # Bounding box
    # -----------------------------------------------------

    if isinstance(bbox, dict):
        bbox_text = (
            f"x_min={bbox.get('x_min')}, "
            f"y_min={bbox.get('y_min')}, "
            f"x_max={bbox.get('x_max')}, "
            f"y_max={bbox.get('y_max')}"
        )
    else:
        bbox_text = "Not available"

    # -----------------------------------------------------
    # XAI
    # -----------------------------------------------------

    gradcam_available = bool(
        images.get("gradcam")
    )

    heatmap_available = bool(
        images.get("gradcam_heatmap")
    )

    if gradcam_available:
        gradcam_text = (
            "Grad-CAM overlay generated."
        )
    else:
        gradcam_text = (
            "Grad-CAM overlay unavailable."
        )

    if heatmap_available:
        heatmap_text = (
            "Grad-CAM heatmap generated."
        )
    else:
        heatmap_text = (
            "Grad-CAM heatmap unavailable."
        )

    # -----------------------------------------------------
    # Report
    # -----------------------------------------------------

    report = f"""
BRAIN MRI AI SCREENING REPORT
========================================

Input
----------------------------------------
Filename: {filename}

MRI VALIDATION
----------------------------------------
Result: {validation_text}
Confidence: {format_percent(validation_confidence)}

TUMOR SCREENING
----------------------------------------
Result: {tumor_screening_text}
Confidence: {format_percent(screening_confidence)}

TUMOR CLASSIFICATION
----------------------------------------
{classification_text}

SEGMENTATION
----------------------------------------
Estimated tumor area: {area_pixels_text}
Estimated tumor area percentage: {area_percentage_text}

Localization bounding box:
{bbox_text}

EXPLAINABILITY (XAI)
----------------------------------------
{gradcam_text}
{heatmap_text}

AI SUMMARY
----------------------------------------
The AI pipeline classified the uploaded image based on
the model outputs described above.

IMPORTANT NOTICE
----------------------------------------
This report is an AI-assisted screening result.
It is not a definitive medical diagnosis and should
be reviewed by a qualified medical professional.

========================================
"""

    return report.strip()


def generate_report_from_prediction(result):
    """
    Alias for backend integration.
    """
    return generate_grounded_report(result)
