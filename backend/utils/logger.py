# backend/utils/logger.py
import os
import logging
from logging.handlers import RotatingFileHandler
from datetime import datetime

# ---------------------------------------------------------
# 🔹 Setup Directories
# ---------------------------------------------------------
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOG_DIR = os.path.join(BASE_DIR, "logs")
os.makedirs(LOG_DIR, exist_ok=True)

# Log file (rotates after 5MB, keeps 3 backups)
LOG_FILE = os.path.join(LOG_DIR, f"app_{datetime.now().strftime('%Y_%m_%d')}.log")

# ---------------------------------------------------------
# 🔹 Configure Logger
# ---------------------------------------------------------
logger = logging.getLogger("verbosphere")
logger.setLevel(logging.INFO)

# Avoid duplicate handlers (important for hot reload)
if not logger.handlers:
    # File handler
    file_handler = RotatingFileHandler(LOG_FILE, maxBytes=5 * 1024 * 1024, backupCount=3)
    file_formatter = logging.Formatter(
        "%(asctime)s | %(levelname)s | %(name)s | %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S",
    )
    file_handler.setFormatter(file_formatter)

    # Console handler
    console_handler = logging.StreamHandler()
    console_formatter = logging.Formatter("🔹 %(levelname)s | %(message)s")
    console_handler.setFormatter(console_formatter)

    logger.addHandler(file_handler)
    logger.addHandler(console_handler)

logger.propagate = False  # Prevents FastAPI double-logging

# ---------------------------------------------------------
# ✅ Helper for other modules
# ---------------------------------------------------------
def get_logger(name: str = None):
    """
    Returns a module-specific logger under the same global configuration.
    Example:
        logger = get_logger(__name__)
        logger.info("Hello world")
    """
    return logger.getChild(name) if name else logger
