# services/whisper/transcriber_basic.py
import time
import torch
import whisper
from services.whisper.base_loader import get_model
from services.whisper.job_manager import add_segment, update_progress, finalize_job
from utils.logger import get_logger

# ---------------------------------------------------------
# Setup
# ---------------------------------------------------------
logger = get_logger(__name__)

# ---------------------------------------------------------
# Main transcription function
# ---------------------------------------------------------
def transcribe_audio(file_path: str, job_id: str):
    """
    Fully transcribes one audio file using Whisper.
    Updates job_manager with progress and segments as transcription proceeds.
    """
    try:
        # Load model (cached if already loaded)
        model, device = get_model()
        logger.info(f"Starting transcription for job {job_id} on device: {device.upper()} | File: {file_path}")

        start_time = time.time()

        # Run Whisper transcription
        result = model.transcribe(
            file_path,
            verbose=False,
            fp16=torch.backends.mps.is_available() or torch.cuda.is_available()
        )

        total_segments = len(result.get("segments", []))
        logger.info(f"Job {job_id}: Whisper returned {total_segments} segments.")

        # Stream updates back to job manager
        for i, seg in enumerate(result["segments"]):
            add_segment(job_id, seg["start"], seg["end"], seg["text"])
            percent = round(((i + 1) / total_segments) * 100, 2)
            update_progress(job_id, percent)
            if i % 10 == 0 or percent == 100.0:
                logger.debug(f"Job {job_id} progress → {percent:.1f}%")

        # Finalize job
        finalize_job(job_id)
        duration = round(time.time() - start_time, 2)
        logger.info(f"Job {job_id} completed in {duration}s ({total_segments} segments).")

    except Exception as e:
        logger.error(f"Error in transcribe_audio(job_id={job_id}): {e}", exc_info=True)
        raise
