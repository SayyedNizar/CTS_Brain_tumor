"""
Bridge to the CTS_Brain_Tumor deep-learning package.

The package (classification/, pipeline/, ScreeningModel/,
segmentation/, ...) exposes two functions we rely on:

    from pipeline.inference import load_models, predict_brain_tumor

If the package folder is missing or torch is unavailable,
every call degrades gracefully to the heuristic fallback
pipeline in ai_service, so the API keeps working while the
model folder is being added or trained weights are missing.
"""

import shutil
import threading
import traceback
import uuid
from pathlib import Path
from typing import Any, Dict, Optional

from app.core.logging_config import logger

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent

# Search order: env override first, then common locations.
CANDIDATE_DIRS = [
    PROJECT_ROOT / "CTS_Brain_Tumor",
    PROJECT_ROOT.parent / "CTS_Brain_Tumor",
    Path("D:/CTS_Brain_Tumor"),
    Path.home() / "CTS_Brain_Tumor",
]

_lock = threading.Lock()
_models: Optional[Dict[str, Any]] = None
_load_attempted = False


def find_package_dir() -> Optional[Path]:
    """Locate the CTS_Brain_Tumor folder if it exists."""

    from app.core.config import settings

    override = getattr(
        settings, "MODEL_PACKAGE_DIR", None
    )

    candidates = []

    if override:
        candidates.append(Path(override))

    candidates.extend(CANDIDATE_DIRS)

    for candidate in candidates:
        if (
            candidate.exists()
            and (candidate / "pipeline" / "inference.py").exists()
        ):
            return candidate

    return None


def is_available() -> bool:
    return load_models() is not None


def load_models() -> Optional[Dict[str, Any]]:
    """Load the DL models once, thread-safe. None if unavailable."""

    global _models, _load_attempted

    if _load_attempted:
        return _models

    with _lock:
        if _load_attempted:
            return _models

        _load_attempted = True

        package_dir = find_package_dir()

        # Never write __pycache__ into the model
        # package - it must stay untouched.
        import sys

        sys.dont_write_bytecode = True

        if package_dir is None:
            logger.info(
                "DL package not found - using fallback pipeline"
            )
            return None

        try:
            import sys

            package_root = str(package_dir)

            if package_root not in sys.path:
                sys.path.insert(0, package_root)

            from pipeline.inference import (  # type: ignore
                load_models as dl_load_models,
            )

            _models = dl_load_models()

            logger.info(
                "DL models loaded | package=%s | device=%s",
                package_root,
                _models.get("device")
                if isinstance(_models, dict)
                else "unknown",
            )

        except Exception:
            logger.error(
                "Failed to load DL models | %s\n%s",
                package_dir,
                traceback.format_exc(),
            )
            _models = None

        return _models


def _copy_output(
    dl_path: Optional[str],
    subfolder: str,
    stem: str,
    suffix: str,
) -> Optional[Dict[str, str]]:
    """Copy a DL-produced image into uploads/ and return
    {path, filename} pointing at the served URL."""

    if not dl_path:
        return None

    source = Path(dl_path)

    if not source.exists():
        return None

    uploads = (
        PROJECT_ROOT / "uploads" / subfolder
    )
    uploads.mkdir(exist_ok=True, parents=True)

    filename = (
        f"{stem}_{uuid.uuid4().hex[:8]}{suffix}"
    )

    shutil.copy2(source, uploads / filename)

    return {
        "path": f"/uploads/{subfolder}/{filename}",
        "filename": filename,
    }


def predict(
    image_path: str,
    original_filename: str,
) -> Optional[Dict[str, Any]]:
    """
    Run the full DL pipeline on a saved image file.

    Returns the raw pipeline dict (validator/screening/
    segmentation/classification) with image outputs
    copied into uploads/, or None if the DL package
    is unavailable or the run fails.
    """

    models = load_models()

    if models is None:
        return None

    output_dir = None

    try:
        import sys
        import tempfile

        from pipeline.inference import (  # type: ignore
            predict_brain_tumor,
        )

        # The pipeline writes its generated images
        # here; we copy them into uploads/ below.
        output_dir = tempfile.mkdtemp(
            prefix="dl_run_"
        )

        result = predict_brain_tumor(
            image_path=image_path,
            validator=models["validator"],
            tumor_screening_model=models["tumor_screening"],
            unet_model=models["unet"],
            classifier=models["classifier"],
            device=models["device"],
            output_dir=output_dir,
        )

        if not isinstance(result, dict):
            return None

        stem = Path(original_filename).stem or "scan"

        images = result.get("images") or {}

        # Map each DL output to its uploads subfolder.
        outputs = {
            "original": "original",
            "mask": "masks",
            "crop": "crops",
            "gradcam": "heatmaps",
            "gradcam_heatmap": "heatmaps",
        }

        copied = {}

        for key, subfolder in outputs.items():
            entry = images.get(key)

            path = (
                entry.get("path")
                if isinstance(entry, dict)
                else entry
            )

            suffix = (
                Path(path).suffix or ".png"
                if path
                else ".png"
            )

            value = _copy_output(
                path, subfolder, stem, suffix
            )

            if value:
                copied[key] = value

        result["images"] = copied

        return result

    except Exception:
        logger.error(
            "DL prediction failed\n%s",
            traceback.format_exc(),
        )
        return None

    finally:
        if output_dir:
            shutil.rmtree(
                output_dir, ignore_errors=True
            )
