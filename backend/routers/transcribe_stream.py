import os
import json
import uuid
import asyncio
from fastapi import APIRouter, UploadFile, Form
from fastapi.responses import StreamingResponse, JSONResponse

from services.whisper.transcriber_stream import transcribe_audio_stream
from services.whisper.job_manager import create_job, get_job, cancel_job
from services.whisper.utils_audio import download_youtube_audio, ensure_wav_16k
from utils.logger import get_logger  # ✅ Import global logger

# Setup
router = APIRouter()
logger = get_logger(__name__)

# POST /api/transcribe_stream/ — Create job and return job_id
@router.post("/")
async def start_streaming_transcription(file: UploadFile = None, url: str = Form(None)):
    job_id = str(uuid.uuid4())
    os.makedirs("temp", exist_ok=True)
    logger.info(f"🎬 Starting new transcription job: {job_id}")

    try:
        # Handle YouTube URL
        if url:
            logger.info(f"YouTube URL received: {url}")
            downloaded_path = download_youtube_audio(url)
            wav_path = ensure_wav_16k(downloaded_path)
            file_path = wav_path
            filename = os.path.basename(file_path)
            logger.info(f"YouTube audio processed successfully: {filename}")

        # Handle local file
        elif file:
            filename = file.filename
            file_path = os.path.join("temp", filename)
            with open(file_path, "wb") as f:
                f.write(await file.read())
            file_path = ensure_wav_16k(file_path)
            logger.info(f"📁 Local file uploaded and converted: {filename}")

        else:
            logger.warning("No input provided (file or URL missing)")
            return {"error": "No input file or URL provided."}

        # Create job and attach file path
        create_job(job_id)
        get_job(job_id)["file_path"] = file_path
        logger.info(f"🧩 Job created successfully: {job_id} | File: {filename}")

        return JSONResponse({"status": "started", "job_id": job_id})

    except Exception as e:
        logger.error(f"Failed to start transcription job {job_id}: {e}", exc_info=True)
        return {"error": str(e)}


# GET /api/transcribe_stream/stream/{job_id} — Stream transcription SSE
@router.get("/stream/{job_id}")
async def stream_transcription(job_id: str):
    job = get_job(job_id)
    if not job:
        logger.warning(f"Invalid job_id received: {job_id}")
        return {"error": "Invalid job_id"}

    file_path = job.get("file_path")
    logger.info(f"📡 Streaming transcription started for job: {job_id}")

    async def event_generator():
        try:
            stream = transcribe_audio_stream(file_path)
            iterator = stream if hasattr(stream, "__aiter__") else _wrap_sync(stream)

            async for update in iterator:
                job_state = get_job(job_id)
                if job_state and job_state["status"] == "cancelled":
                    msg = f"Job {job_id} cancelled mid-stream."
                    logger.info(msg)
                    yield f'event: cancelled\ndata: {json.dumps({"message": msg})}\n\n'
                    await asyncio.sleep(0.05)
                    return

                if "progress" in update:
                    yield f"event: progress\ndata: {json.dumps(update)}\n\n"
                elif update.get("done"):
                    logger.info(f"Job {job_id} completed successfully.")
                    yield f"event: done\ndata: {json.dumps(update)}\n\n"
                    return

                await asyncio.sleep(0.05)

        except asyncio.CancelledError:
            logger.warning(f"Client disconnected mid-stream: {job_id}")
            cancel_job(job_id)
            return

        except Exception as e:
            logger.error(f"Error during streaming for job {job_id}: {e}", exc_info=True)
            yield f'event: error\ndata: {json.dumps({"message": str(e)})}\n\n'

    return StreamingResponse(event_generator(), media_type="text/event-stream")


# POST /api/transcribe_stream/cancel/{job_id} — Cancel job
@router.post("/cancel/{job_id}")
async def cancel_streaming_job(job_id: str):
    cancel_job(job_id)
    logger.info(f"Cancel endpoint hit for job: {job_id}")
    return {"status": "cancelled", "job_id": job_id}


# Helper for sync→async wrapping
async def _wrap_sync(gen):
    for item in gen:
        yield item
        await asyncio.sleep(0)
