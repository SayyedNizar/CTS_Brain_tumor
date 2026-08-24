
import torch
import cv2
import numpy as np

from model import UNet


IMG_SIZE = 256


def preprocess_image(image_path):

    image = cv2.imread(
        image_path,
        cv2.IMREAD_GRAYSCALE
    )

    if image is None:
        raise ValueError(
            f"Could not read image: {image_path}"
        )

    image = cv2.resize(
        image,
        (IMG_SIZE, IMG_SIZE),
        interpolation=cv2.INTER_LINEAR
    )

    image = image.astype(np.float32) / 255.0

    # H,W → 1,H,W
    image = np.expand_dims(
        image,
        axis=0
    )

    return image


def load_model(model_path, device):

    model = UNet()

    checkpoint = torch.load(
        model_path,
        map_location=device
    )

    model.load_state_dict(checkpoint)

    model.to(device)

    model.eval()

    return model


def segment_mri(
    image_path,
    model,
    device,
    threshold=0.5
):

    image = preprocess_image(
        image_path
    )

    image_tensor = torch.tensor(
        image,
        dtype=torch.float32
    )

    # Add batch dimension
    image_tensor = image_tensor.unsqueeze(0)

    image_tensor = image_tensor.to(device)

    with torch.no_grad():

        output = model(
            image_tensor
        )

        probability = torch.sigmoid(
            output
        )

        mask = (
            probability > threshold
        ).float()

    probability = (
        probability
        .squeeze()
        .cpu()
        .numpy()
    )

    mask = (
        mask
        .squeeze()
        .cpu()
        .numpy()
    )

    tumor_pixels = np.sum(mask)

    total_pixels = (
        mask.shape[0] *
        mask.shape[1]
    )

    tumor_area_percentage = (
        tumor_pixels /
        total_pixels
    ) * 100

    tumor_detected = (
        tumor_pixels > 0
    )

    return {
        "tumor_detected":
            bool(tumor_detected),

        "tumor_area_pixels":
            int(tumor_pixels),

        "tumor_area_percentage":
            float(tumor_area_percentage),

        "mask":
            mask,

        "probability_map":
            probability
    }
