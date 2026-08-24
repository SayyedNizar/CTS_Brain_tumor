
import numpy as np


def crop_tumor_with_context(image, mask, crop_size=96):

    if image.ndim == 3:
        image_2d = image[0]
    else:
        image_2d = image

    if mask.ndim == 3:
        mask_2d = mask[0]
    else:
        mask_2d = mask

    ys, xs = np.where(mask_2d > 0)

    if len(xs) == 0:
        return None

    center_x = int((xs.min() + xs.max()) / 2)
    center_y = int((ys.min() + ys.max()) / 2)

    half = crop_size // 2

    x_min = center_x - half
    x_max = center_x + half

    y_min = center_y - half
    y_max = center_y + half

    if x_min < 0:
        x_max += -x_min
        x_min = 0

    if y_min < 0:
        y_max += -y_min
        y_min = 0

    if x_max > image_2d.shape[1]:
        x_min -= (x_max - image_2d.shape[1])
        x_max = image_2d.shape[1]

    if y_max > image_2d.shape[0]:
        y_min -= (y_max - image_2d.shape[0])
        y_max = image_2d.shape[0]

    x_min = max(0, x_min)
    y_min = max(0, y_min)

    crop = image_2d[y_min:y_max, x_min:x_max]

    bbox = {
        "x_min": int(x_min),
        "y_min": int(y_min),
        "x_max": int(x_max),
        "y_max": int(y_max)
    }

    return crop, bbox
