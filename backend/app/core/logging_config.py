import logging
from logging.handlers import RotatingFileHandler
from pathlib import Path


# ============================================================
# LOG DIRECTORY
# ============================================================

BASE_DIR = Path(__file__).resolve().parent.parent.parent
LOG_DIR = BASE_DIR / "logs"

LOG_DIR.mkdir(
    parents=True,
    exist_ok=True
)


# ============================================================
# LOG FILES
# ============================================================

APP_LOG_FILE = LOG_DIR / "app.log"


# ============================================================
# LOG FORMAT
# ============================================================

LOG_FORMAT = (
    "%(asctime)s | "
    "%(levelname)s | "
    "%(name)s | "
    "%(message)s"
)

DATE_FORMAT = "%Y-%m-%d %H:%M:%S"


# ============================================================
# CONFIGURE APPLICATION LOGGER
# ============================================================

def setup_logging() -> None:

    formatter = logging.Formatter(
        fmt=LOG_FORMAT,
        datefmt=DATE_FORMAT
    )

    # --------------------------------------------------------
    # File Handler
    # --------------------------------------------------------

    file_handler = RotatingFileHandler(
        filename=APP_LOG_FILE,
        maxBytes=5 * 1024 * 1024,  # 5 MB
        backupCount=5,
        encoding="utf-8"
    )

    file_handler.setLevel(
        logging.INFO
    )

    file_handler.setFormatter(
        formatter
    )

    # --------------------------------------------------------
    # Console Handler
    # --------------------------------------------------------

    console_handler = logging.StreamHandler()

    console_handler.setLevel(
        logging.INFO
    )

    console_handler.setFormatter(
        formatter
    )

    # --------------------------------------------------------
    # Root Logger
    # --------------------------------------------------------

    root_logger = logging.getLogger()

    root_logger.setLevel(
        logging.INFO
    )

    # Avoid duplicate handlers when
    # Uvicorn reloads the application.

    if not root_logger.handlers:

        root_logger.addHandler(
            console_handler
        )

        root_logger.addHandler(
            file_handler
        )


# ============================================================
# APPLICATION LOGGER
# ============================================================

logger = logging.getLogger(
    "brain_tumor_api"
)