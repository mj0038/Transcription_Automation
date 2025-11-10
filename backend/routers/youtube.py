# routers/youtube.py
import uuid
from fastapi import APIRouter, Query, BackgroundTasks
from services.whisper.utils_audio import download_youtube_audio
from services.whisper.job_manager import create_job  
from services.whisper.transcriber_basic import transcribe_audio  
from utils.logger import get_logger  # ✅ Import centralized logger

# ---------------------------------------------------------
# Setup
# ---------------------------------------------------------
router = APIRouter()
logger = get_logger(__name__)

# ---------------------------------------------------------
# GET /api/youtube — Download & Transcribe YouTube Audio
# ---------------------------------------------------------
@router.get("")
async def transcribe_youtube(
    url: str = Query(..., description="YouTube video URL to transcribe"),
    background_tasks: BackgroundTasks = None,
):
    """
    Downloads YouTube audio, registers a transcription job,
    and runs Whisper transcription in the background.
    """
    job_id = str(uuid.uuid4())
    logger.info(f"Received YouTube transcription request: {url}")

    try:
        # Step 1️⃣: Download YouTube audio as MP3
        file_path = download_youtube_audio(url)
        logger.info(f"YouTube audio downloaded → {file_path}")

        # Step 2️⃣: Register the new transcription job
        create_job(job_id)
        logger.info(f"Job registered successfully: {job_id}")

        # Step 3️⃣: Launch Whisper transcription in background
        background_tasks.add_task(transcribe_audio, file_path, job_id)
        logger.info(f"Background transcription task started for job: {job_id}")

        return {"status": "started", "job_id": job_id}

    except Exception as e:
        logger.error(f"Error processing YouTube transcription: {e}", exc_info=True)
        return {"error": str(e)}
