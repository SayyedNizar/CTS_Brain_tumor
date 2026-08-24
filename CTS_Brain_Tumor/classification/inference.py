
import torch
import cv2
import numpy as np

from model import create_model


IMG_SIZE = 224

CLASS_NAMES = [
    "glioma",
    "meningioma",
    "pituitary"
]


def load_model(model_path, device):

    model = create_model()

    checkpoint = torch.load(
        model_path,
        map_location=device
    )

    model.load_state_dict(checkpoint)

    model.to(device)

    model.eval()

    return model


def preprocess_crop(crop_path):

    crop = cv2.imread(
        crop_path,
        cv2.IMREAD_GRAYSCALE
    )

    if crop is None:
        raise ValueError(
            f"Could not read crop: {crop_path}"
        )

    # 96×96 → 224×224
    crop = cv2.resize(
        crop,
        (IMG_SIZE, IMG_SIZE),
        interpolation=cv2.INTER_LINEAR
    )

    # Grayscale → RGB
    crop = cv2.cvtColor(
        crop,
        cv2.COLOR_GRAY2RGB
    )

    # [0,255] → [0,1]
    crop = (
        crop.astype(np.float32) / 255.0
    )

    # ImageNet normalization
    mean = np.array(
        [0.485, 0.456, 0.406],
        dtype=np.float32
    )

    std = np.array(
        [0.229, 0.224, 0.225],
        dtype=np.float32
    )

    crop = (
        crop - mean
    ) / std

    # H,W,C → C,H,W
    crop = np.transpose(
        crop,
        (2, 0, 1)
    )

    # Add batch dimension
    crop = np.expand_dims(
        crop,
        axis=0
    )

    return torch.tensor(
        crop,
        dtype=torch.float32
    )


def classify_crop(
    crop_path,
    model,
    device
):

    image = preprocess_crop(
        crop_path
    )

    image = image.to(device)

    with torch.no_grad():

        output = model(image)

        probabilities = torch.softmax(
            output,
            dim=1
        )

        confidence, prediction = torch.max(
            probabilities,
            dim=1
        )

    class_index = prediction.item()

    return {
        "tumor_type":
            CLASS_NAMES[class_index],

        "confidence":
            float(confidence.item()),

        "probabilities": {
            CLASS_NAMES[i]:
                float(probabilities[0][i].item())
            for i in range(len(CLASS_NAMES))
        }
    }
