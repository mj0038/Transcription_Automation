# services/whisper/base_loader.py
import torch
import whisper
from utils.logger import get_logger  

# ---------------------------------------------------------
# Setup
# ---------------------------------------------------------
_model = None
_device = None
logger = get_logger(__name__)

# ---------------------------------------------------------
# Load Whisper model (singleton)
# ---------------------------------------------------------
def load_whisper_model(model_name="base"):
    """
    Loads Whisper model once (global singleton).
    Automatically selects best device:
      • MPS  → Apple Silicon GPU (macOS)
      • CUDA → NVIDIA GPU
      • CPU  → fallback
    """
    global _model, _device

    # Reuse existing model
    if _model is not None:
        logger.info(f"Reusing already loaded Whisper model '{model_name}' on {_device.upper()}")
        return _model, _device

    try:
        #best device
        if torch.backends.mps.is_available():
            _device = "mps"
        elif torch.cuda.is_available():
            _device = "cuda"
        else:
            _device = "cpu"

        # Log chosen device
        logger.info(f"⚙️ Loading Whisper model '{model_name}' on {_device.upper()}")

        # Load model once
        _model = whisper.load_model(model_name, device=_device)
        logger.info(f"Whisper model '{model_name}' loaded successfully on {_device.upper()}")

    except Exception as e:
        logger.error(f"Failed to load Whisper model '{model_name}': {e}", exc_info=True)
        raise RuntimeError(f"Model load failed: {e}")

    return _model, _device


# ---------------------------------------------------------
# Get loaded model (lazy init)
# ---------------------------------------------------------
def get_model():
    """Return the globally loaded model and device."""
    if _model is None or _device is None:
        logger.warning("Whisper model not loaded yet — calling load_whisper_model()")
        return load_whisper_model()
    logger.debug(f"Returning existing Whisper model on {_device.upper()}")
    return _model, _device
