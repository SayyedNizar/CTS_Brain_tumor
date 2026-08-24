
import os
import cv2
import torch
import torch.nn as nn
import numpy as np
from pathlib import Path

from torchvision import models, transforms

from segmentation.model import UNet
from classification.model import create_model
from pipeline import xai


# =========================================================
# Configuration
# =========================================================

IMG_SIZE = 256
CROP_SIZE = 96

VALIDATOR_SIZE = 224
SCREENING_SIZE = 224

CLASS_NAMES = [
    "glioma",
    "meningioma",
    "pituitary"
]


# =========================================================
# Model Paths
# =========================================================

PROJECT_ROOT = Path(__file__).resolve().parent.parent

SCREENING_MODEL_DIR = PROJECT_ROOT / "ScreeningModel"
SEGMENTATION_MODEL_DIR = PROJECT_ROOT / "segmentation"
CLASSIFICATION_MODEL_DIR = PROJECT_ROOT / "classification"

VALIDATOR_MODEL_PATH = (
    SCREENING_MODEL_DIR / "brain_mri_validator_hardneg.pth"
)

TUMOR_SCREENING_MODEL_PATH = (
    SCREENING_MODEL_DIR / "tumor_screening.pth"
)

UNET_MODEL_PATH = (
    SEGMENTATION_MODEL_DIR / "best_unet_tversky.pth"
)

VGG16_MODEL_PATH = (
    CLASSIFICATION_MODEL_DIR / "best_vgg16_roi.pth"
)

OUTPUT_DIR = PROJECT_ROOT / "outputs"


# =========================================================
# Load ResNet18 Binary Models
# =========================================================

def load_resnet18_binary(model_path, device):

    checkpoint = torch.load(
        model_path,
        map_location=device
    )

    # Create ResNet18
    model = models.resnet18(
        weights=None
    )

    # Both supplied models have 2 output classes
    model.fc = nn.Sequential(
        nn.Dropout(p=0.3),
        nn.Linear(
            model.fc.in_features,
            2
        )
    )

    # Load trained weights
    model.load_state_dict(
        checkpoint["model_state_dict"]
    )

    model.to(device)
    model.eval()

    # Recover class mapping from checkpoint
    class_to_idx = checkpoint.get(
        "class_to_idx",
        None
    )

    return model, class_to_idx


# =========================================================
# Load Brain MRI Validator
# =========================================================

def load_validator(
    model_path=VALIDATOR_MODEL_PATH,
    device=None
):

    if device is None:
        device = torch.device(
            "cuda"
            if torch.cuda.is_available()
            else "cpu"
        )

    model, class_to_idx = load_resnet18_binary(
        model_path,
        device
    )

    return model


# =========================================================
# Load Tumor Screening Model
# =========================================================

def load_tumor_screening(
    model_path=TUMOR_SCREENING_MODEL_PATH,
    device=None
):

    if device is None:
        device = torch.device(
            "cuda"
            if torch.cuda.is_available()
            else "cpu"
        )

    model, class_to_idx = load_resnet18_binary(
        model_path,
        device
    )

    return model




# =========================================================
# Load ALL Models
# =========================================================

def load_models(device=None):

    if device is None:
        device = torch.device(
            "cuda"
            if torch.cuda.is_available()
            else "cpu"
        )

    print(f"Loading models on: {device}")

    print("Loading Brain MRI Validator...")
    validator = load_validator(
        device=device
    )

    print("Loading Tumor Screening Model...")
    tumor_screening_model = load_tumor_screening(
        device=device
    )

    print("Loading U-Net...")
    unet_model = load_unet(
        UNET_MODEL_PATH,
        device
    )

    print("Loading VGG16 Classifier...")
    classifier = load_classifier(
        VGG16_MODEL_PATH,
        device
    )

    print("All models loaded successfully.")

    return {
        "validator": validator,
        "tumor_screening": tumor_screening_model,
        "unet": unet_model,
        "classifier": classifier,
        "device": device
    }


# =========================================================
# Preprocess Binary ResNet Input
# =========================================================

def preprocess_binary_model(image_path):

    image = cv2.imread(
        image_path,
        cv2.IMREAD_GRAYSCALE
    )

    if image is None:
        raise ValueError(
            f"Could not read MRI: {image_path}"
        )

    image = cv2.resize(
        image,
        (
            VALIDATOR_SIZE,
            VALIDATOR_SIZE
        ),
        interpolation=cv2.INTER_LINEAR
    )

    # Convert grayscale → RGB
    image = cv2.cvtColor(
        image,
        cv2.COLOR_GRAY2RGB
    )

    image = image.astype(
        np.float32
    ) / 255.0

    mean = np.array(
        [0.485, 0.456, 0.406],
        dtype=np.float32
    )

    std = np.array(
        [0.229, 0.224, 0.225],
        dtype=np.float32
    )

    image = (
        image - mean
    ) / std

    image = np.transpose(
        image,
        (2, 0, 1)
    )

    image = np.expand_dims(
        image,
        axis=0
    )

    return torch.tensor(
        image,
        dtype=torch.float32
    )


# =========================================================
# Validate Brain MRI
# =========================================================

def validate_brain_mri(
    image_path,
    validator,
    device
):

    tensor = preprocess_binary_model(
        image_path
    ).to(device)

    with torch.no_grad():

        output = validator(
            tensor
        )

        probabilities = torch.softmax(
            output,
            dim=1
        )

        confidence, prediction = torch.max(
            probabilities,
            dim=1
        )

    predicted_index = prediction.item()

    # Checkpoint mapping:
    # brain_mri = 0
    # not_brain_mri = 1

    is_brain_mri = (
        predicted_index == 0
    )

    return {

        "is_brain_mri":
            is_brain_mri,

        "label":
            (
                "brain_mri"
                if is_brain_mri
                else "not_brain_mri"
            ),

        "confidence":
            float(
                confidence.item()
            ),

        "probabilities": {

            "brain_mri":
                float(
                    probabilities[0][0].item()
                ),

            "not_brain_mri":
                float(
                    probabilities[0][1].item()
                )
        }
    }


# =========================================================
# Screen for Tumor
# =========================================================

def screen_tumor(
    image_path,
    tumor_model,
    device
):

    tensor = preprocess_binary_model(
        image_path
    ).to(device)

    with torch.no_grad():

        output = tumor_model(
            tensor
        )

        probabilities = torch.softmax(
            output,
            dim=1
        )

        confidence, prediction = torch.max(
            probabilities,
            dim=1
        )

    predicted_index = prediction.item()

    # Checkpoint mapping:
    # no_tumor = 0
    # tumor = 1

    tumor_detected = (
        predicted_index == 1
    )

    return {

        "tumor_detected":
            tumor_detected,

        "label":
            (
                "tumor"
                if tumor_detected
                else "no_tumor"
            ),

        "confidence":
            float(
                confidence.item()
            ),

        "probabilities": {

            "no_tumor":
                float(
                    probabilities[0][0].item()
                ),

            "tumor":
                float(
                    probabilities[0][1].item()
                )
        }
    }


# =========================================================
# Load U-Net
# =========================================================

def load_unet(model_path, device):

    model = UNet()

    checkpoint = torch.load(
        model_path,
        map_location=device
    )

    # Support both raw state_dict and
    # checkpoint dictionaries
    if isinstance(checkpoint, dict) and \
       "model_state_dict" in checkpoint:

        checkpoint = checkpoint[
            "model_state_dict"
        ]

    model.load_state_dict(
        checkpoint
    )

    model.to(device)
    model.eval()

    return model


# =========================================================
# Load VGG16
# =========================================================

def load_classifier(model_path, device):

    model = create_model()

    checkpoint = torch.load(
        model_path,
        map_location=device
    )

    # Support both raw state_dict and
    # checkpoint dictionaries
    if isinstance(checkpoint, dict) and \
       "model_state_dict" in checkpoint:

        checkpoint = checkpoint[
            "model_state_dict"
        ]

    model.load_state_dict(
        checkpoint
    )

    model.to(device)
    model.eval()

    return model


# =========================================================
# Preprocess MRI
# =========================================================

def preprocess_mri(image_path):

    image = cv2.imread(
        image_path,
        cv2.IMREAD_GRAYSCALE
    )

    if image is None:
        raise ValueError(
            f"Could not read MRI: {image_path}"
        )

    original = image.copy()

    image = cv2.resize(
        image,
        (IMG_SIZE, IMG_SIZE),
        interpolation=cv2.INTER_LINEAR
    )

    image = (
        image.astype(np.float32) / 255.0
    )

    image = np.expand_dims(
        image,
        axis=0
    )

    image = np.expand_dims(
        image,
        axis=0
    )

    return original, image


# =========================================================
# U-Net Segmentation
# =========================================================

def segment_image(
    image,
    unet_model,
    device,
    threshold=0.5
):

    tensor = torch.tensor(
        image,
        dtype=torch.float32
    ).to(device)

    with torch.no_grad():

        output = unet_model(
            tensor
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
        .astype(np.uint8)
    )

    return mask, probability


# =========================================================
# Create Tumor + Context Crop
# =========================================================

def create_tumor_crop(
    resized_image,
    mask,
    crop_size=96,
    margin=15
):

    ys, xs = np.where(mask > 0)

    if len(xs) == 0:
        return None, None

    x_min = xs.min()
    x_max = xs.max()

    y_min = ys.min()
    y_max = ys.max()

    center_x = (
        x_min + x_max
    ) // 2

    center_y = (
        y_min + y_max
    ) // 2

    half = crop_size // 2

    x1 = center_x - half
    y1 = center_y - half

    x2 = x1 + crop_size
    y2 = y1 + crop_size

    if x1 < 0:
        x1 = 0
        x2 = crop_size

    if y1 < 0:
        y1 = 0
        y2 = crop_size

    if x2 > resized_image.shape[1]:
        x2 = resized_image.shape[1]
        x1 = x2 - crop_size

    if y2 > resized_image.shape[0]:
        y2 = resized_image.shape[0]
        y1 = y2 - crop_size

    x1 = max(0, x1)
    y1 = max(0, y1)

    crop = resized_image[
        y1:y2,
        x1:x2
    ]

    if crop.shape != (
        crop_size,
        crop_size
    ):

        crop = cv2.resize(
            crop,
            (crop_size, crop_size),
            interpolation=cv2.INTER_LINEAR
        )

    bbox = {
        "x_min": int(x1),
        "y_min": int(y1),
        "x_max": int(x2),
        "y_max": int(y2)
    }

    return crop, bbox


# =========================================================
# Preprocess Crop for VGG16
# =========================================================

def preprocess_crop(crop):

    crop = cv2.resize(
        crop,
        (224, 224),
        interpolation=cv2.INTER_LINEAR
    )

    crop = cv2.cvtColor(
        crop,
        cv2.COLOR_GRAY2RGB
    )

    crop = (
        crop.astype(np.float32) / 255.0
    )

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

    crop = np.transpose(
        crop,
        (2, 0, 1)
    )

    crop = np.expand_dims(
        crop,
        axis=0
    )

    return torch.tensor(
        crop,
        dtype=torch.float32
    )


# =========================================================
# VGG16 Classification
# =========================================================

def classify_crop(
    crop,
    classifier,
    device
):

    tensor = preprocess_crop(
        crop
    ).to(device)

    with torch.no_grad():

        output = classifier(
            tensor
        )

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
            float(
                confidence.item()
            ),

        "probabilities": {

            CLASS_NAMES[i]:
                float(
                    probabilities[0][i].item()
                )

            for i in range(
                len(CLASS_NAMES)
            )
        }
    }


# =========================================================
# MASTER PIPELINE
# =========================================================

def predict_brain_tumor(
    image_path,
    validator,
    tumor_screening_model,
    unet_model,
    classifier,
    device,
    output_dir="/content/dl_outputs"
):

    output_dir = Path(output_dir)

    output_dir.mkdir(
        parents=True,
        exist_ok=True
    )

    filename = os.path.basename(
        image_path
    )

    stem = os.path.splitext(
        filename
    )[0]

    # -----------------------------------------------------
    # 1. Validate Brain MRI
    # -----------------------------------------------------

    validation = validate_brain_mri(
        image_path,
        validator,
        device
    )

    if not validation["is_brain_mri"]:

        return {

            "status":
                "rejected",

            "filename":
                filename,

            "reason":
                "Uploaded image does not appear to be a brain MRI.",

            "brain_mri_validation":
                validation,

            "tumor_detected":
                None,

            "tumor_type":
                None,

            "confidence":
                None,

            "probabilities":
                None,

            "images": {}
        }

    # -----------------------------------------------------
    # 2. Tumor Screening
    # -----------------------------------------------------

    screening = screen_tumor(
        image_path,
        tumor_screening_model,
        device
    )

    if not screening["tumor_detected"]:

        return {

            "status":
                "success",

            "filename":
                filename,

            "brain_mri_validation":
                validation,

            "tumor_screening":
                screening,

            "tumor_detected":
                False,

            "tumor_type":
                None,

            "confidence":
                None,

            "probabilities":
                None,

            "tumor_area_pixels":
                0,

            "tumor_area_percentage":
                0.0,

            "bbox":
                None,

            "images": {}
        }

    # -----------------------------------------------------
    # 3. Read MRI
    # -----------------------------------------------------

    original, processed = preprocess_mri(
        image_path
    )

    # -----------------------------------------------------
    # 4. U-Net segmentation
    # -----------------------------------------------------

    mask, probability = segment_image(
        processed,
        unet_model,
        device
    )

    tumor_pixels = int(
        np.sum(mask)
    )

    total_pixels = (
        mask.shape[0] *
        mask.shape[1]
    )

    tumor_area_percentage = (
        tumor_pixels /
        total_pixels
    ) * 100

    # -----------------------------------------------------
    # 5. Save original MRI
    # -----------------------------------------------------

    original_path = os.path.join(
        output_dir,
        f"{stem}_original.jpg"
    )

    cv2.imwrite(
        original_path,
        original
    )

    # -----------------------------------------------------
    # 6. Save segmentation mask
    # -----------------------------------------------------

    mask_path = os.path.join(
        output_dir,
        f"{stem}_mask.png"
    )

    cv2.imwrite(
        mask_path,
        mask * 255
    )

    # -----------------------------------------------------
    # 7. Safety check
    # -----------------------------------------------------

    if tumor_pixels == 0:

        return {

            "status":
                "success",

            "filename":
                filename,

            "brain_mri_validation":
                validation,

            "tumor_screening":
                screening,

            "tumor_detected":
                True,

            "tumor_type":
                None,

            "confidence":
                screening["confidence"],

            "probabilities":
                None,

            "tumor_area_pixels":
                0,

            "tumor_area_percentage":
                0.0,

            "bbox":
                None,

            "images": {

                "original": {
                    "path":
                        original_path,
                    "filename":
                        os.path.basename(
                            original_path
                        )
                },

                "mask": {
                    "path":
                        mask_path,
                    "filename":
                        os.path.basename(
                            mask_path
                        )
                },

                "crop":
                    None
            }
        }

    # -----------------------------------------------------
    # 8. Resize image for crop
    # -----------------------------------------------------

    resized_image = cv2.resize(
        original,
        (IMG_SIZE, IMG_SIZE),
        interpolation=cv2.INTER_LINEAR
    )

    # -----------------------------------------------------
    # 9. Create tumor + context crop
    # -----------------------------------------------------

    crop, bbox = create_tumor_crop(
        resized_image,
        mask
    )

    if crop is None:

        raise RuntimeError(
            "Tumor detected but crop "
            "could not be created."
        )

    # -----------------------------------------------------
    # 10. Create matching U-Net crop mask
    # -----------------------------------------------------

    crop_mask = mask[
        bbox["y_min"]:bbox["y_max"],
        bbox["x_min"]:bbox["x_max"]
    ].copy()

    if crop_mask.shape != crop.shape:

        crop_mask = cv2.resize(
            crop_mask,
            (
                crop.shape[1],
                crop.shape[0]
            ),
            interpolation=cv2.INTER_NEAREST
        )

    # -----------------------------------------------------
    # 11. Save crop
    # -----------------------------------------------------

    crop_path = os.path.join(
        output_dir,
        f"{stem}_crop.png"
    )

    cv2.imwrite(
        crop_path,
        crop
    )

    # -----------------------------------------------------
    # 11. VGG16 Classification
    # -----------------------------------------------------

    classification = classify_crop(
        crop,
        classifier,
        device
    )

    # -----------------------------------------------------
    # 12. Grad-CAM XAI
    # -----------------------------------------------------

    xai_tensor = preprocess_crop(
        crop
    ).to(device)

    target_class = CLASS_NAMES.index(
        classification["tumor_type"]
    )

    cam, _, _ = xai.generate_gradcam(
        classifier,
        xai_tensor,
        target_class=target_class,
        spatial_mask=crop_mask
    )

    gradcam_overlay, gradcam_heatmap = (
        xai.create_gradcam_overlay(
            crop,
            cam,
            spatial_mask=crop_mask
        )
    )

    # -----------------------------------------------------
    # 13. Save Grad-CAM outputs
    # -----------------------------------------------------

    gradcam_path = (
        output_dir /
        f"{stem}_gradcam_overlay.png"
    )

    heatmap_path = (
        output_dir /
        f"{stem}_gradcam_heatmap.png"
    )

    cv2.imwrite(
        str(gradcam_path),
        gradcam_overlay
    )

    cv2.imwrite(
        str(heatmap_path),
        gradcam_heatmap
    )

    # -----------------------------------------------------
    # 14. Final result
    # -----------------------------------------------------

    return {

        "status":
            "success",

        "filename":
            filename,

        "brain_mri_validation":
            validation,

        "tumor_screening":
            screening,

        "tumor_detected":
            True,

        "tumor_type":
            classification[
                "tumor_type"
            ],

        "confidence":
            classification[
                "confidence"
            ],

        "probabilities":
            classification[
                "probabilities"
            ],

        "tumor_area_pixels":
            tumor_pixels,

        "tumor_area_percentage":
            float(
                tumor_area_percentage
            ),

        "bbox":
            bbox,

        "images": {

            "original": {
                "path":
                    original_path,
                "filename":
                    os.path.basename(
                        original_path
                    )
            },

            "mask": {
                "path":
                    mask_path,
                "filename":
                    os.path.basename(
                        mask_path
                    )
            },

            "crop": {
                "path":
                    crop_path,
                "filename":
                    os.path.basename(
                        crop_path
                    )
            },

            "gradcam": {
                "path":
                    str(gradcam_path),
                "filename":
                    os.path.basename(
                        gradcam_path
                    )
            },

            "gradcam_heatmap": {
                "path":
                    str(heatmap_path),
                "filename":
                    os.path.basename(
                        heatmap_path
                    )
            }
        }
    }
