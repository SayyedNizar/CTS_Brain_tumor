from io import BytesIO

from PIL import Image

from app.schemas.prediction import PredictionResponse
from app.services.ai_service import predict_mri


def test_predict_mri_mock_inference_for_png():
    image = Image.new("RGB", (64, 64), color=(255, 128, 0))
    buffer = BytesIO()
    image.save(buffer, format="PNG")

    response = predict_mri(buffer.getvalue(), "test.png")

    assert isinstance(response, PredictionResponse)
    assert response.predicted_class in {"glioma", "meningioma", "pituitary", "no_tumor"}
    assert 0.0 <= response.confidence_score <= 1.0
    assert set(response.class_probabilities.keys()) == {
        "glioma",
        "meningioma",
        "pituitary",
        "no_tumor",
    }
    assert response.requires_manual_review is (response.confidence_score < 0.75)
    assert response.gradcam_image_url is None or response.gradcam_image_url.startswith("/uploads/")
