
import cv2
import torch
import numpy as np


# =========================================================
# Disable In-Place ReLU
# =========================================================

def disable_inplace_relu(model):

    for module in model.modules():

        if isinstance(
            module,
            torch.nn.ReLU
        ):
            module.inplace = False

    return model


# =========================================================
# Find Last Convolutional Layer
# =========================================================

def find_last_conv_layer(model):

    last_conv = None

    for layer in model.modules():

        if isinstance(
            layer,
            torch.nn.Conv2d
        ):
            last_conv = layer

    if last_conv is None:

        raise ValueError(
            "No Conv2d layer found in the model."
        )

    return last_conv


# =========================================================
# Grad-CAM
# =========================================================

def generate_gradcam(
    model,
    input_tensor,
    target_class=None,
    spatial_mask=None
):

    model = disable_inplace_relu(model)

    model.eval()

    target_layer = find_last_conv_layer(
        model
    )

    activations = []
    gradients = []

    # -----------------------------------------------------
    # Forward Hook
    # -----------------------------------------------------

    def forward_hook(
        module,
        input,
        output
    ):

        activations.append(
            output
        )

    # -----------------------------------------------------
    # Backward Hook
    # -----------------------------------------------------

    def backward_hook(
        module,
        grad_input,
        grad_output
    ):

        gradients.append(
            grad_output[0]
        )

    forward_handle = (
        target_layer.register_forward_hook(
            forward_hook
        )
    )

    backward_handle = (
        target_layer.register_full_backward_hook(
            backward_hook
        )
    )

    try:

        # -------------------------------------------------
        # Forward
        # -------------------------------------------------

        model.zero_grad()

        output = model(
            input_tensor
        )

        probabilities = torch.softmax(
            output,
            dim=1
        )

        predicted_class = torch.argmax(
            probabilities,
            dim=1
        ).item()

        if target_class is None:

            target_class = predicted_class

        # -------------------------------------------------
        # Backward
        # -------------------------------------------------

        score = output[
            0,
            target_class
        ]

        score.backward()

        # -------------------------------------------------
        # Activations + Gradients
        # -------------------------------------------------

        activation = activations[0]

        gradient = gradients[0]

        # Global average pooling
        weights = gradient.mean(
            dim=(2, 3),
            keepdim=True
        )

        # Weighted activation maps
        cam = (
            weights * activation
        ).sum(
            dim=1,
            keepdim=True
        )

        cam = torch.relu(
            cam
        )

        cam = cam.squeeze()

        # -------------------------------------------------
        # Normalize
        # -------------------------------------------------

        cam = (
            cam - cam.min()
        ) / (
            cam.max() -
            cam.min() +
            1e-8
        )

        cam = (
            cam
            .detach()
            .cpu()
            .numpy()
        )

        # -------------------------------------------------
        # Apply U-Net Spatial Mask
        # -------------------------------------------------

        if spatial_mask is not None:

            mask_resized = cv2.resize(
                spatial_mask.astype(
                    np.uint8
                ),
                (
                    cam.shape[1],
                    cam.shape[0]
                ),
                interpolation=cv2.INTER_NEAREST
            )

            mask_resized = (
                mask_resized > 0
            ).astype(
                np.float32
            )

            cam = (
                cam *
                mask_resized
            )

            # Re-normalize after masking
            cam_max = cam.max()

            if cam_max > 0:

                cam = (
                    cam /
                    cam_max
                )

        return (
            cam,
            predicted_class,
            probabilities
            .detach()
            .cpu()
            .numpy()[0]
        )

    finally:

        forward_handle.remove()

        backward_handle.remove()


# =========================================================
# Create Grad-CAM Overlay
# =========================================================

def create_gradcam_overlay(
    crop,
    cam,
    output_size=(224, 224),
    alpha=0.40,
    spatial_mask=None
):

    # -----------------------------------------------------
    # Resize CAM
    # -----------------------------------------------------

    cam = cv2.resize(
        cam,
        output_size,
        interpolation=cv2.INTER_LINEAR
    )

    cam_uint8 = np.uint8(
        cam * 255
    )

    # -----------------------------------------------------
    # Heatmap
    # -----------------------------------------------------

    heatmap = cv2.applyColorMap(
        cam_uint8,
        cv2.COLORMAP_JET
    )

    # -----------------------------------------------------
    # Original Crop
    # -----------------------------------------------------

    crop = cv2.resize(
        crop,
        output_size,
        interpolation=cv2.INTER_LINEAR
    )

    if len(crop.shape) == 2:

        original = cv2.cvtColor(
            crop,
            cv2.COLOR_GRAY2BGR
        )

    else:

        original = crop

    # -----------------------------------------------------
    # Blend
    # -----------------------------------------------------

    blended = cv2.addWeighted(
        original,
        1.0 - alpha,
        heatmap,
        alpha,
        0
    )

    # -----------------------------------------------------
    # Keep Overlay Inside U-Net Region
    # -----------------------------------------------------

    if spatial_mask is not None:

        mask_resized = cv2.resize(
            spatial_mask.astype(
                np.uint8
            ),
            output_size,
            interpolation=cv2.INTER_NEAREST
        )

        mask_resized = (
            mask_resized > 0
        )

        overlay = original.copy()

        overlay[
            mask_resized
        ] = blended[
            mask_resized
        ]

    else:

        overlay = blended

    return overlay, heatmap
