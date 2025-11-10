# routers/transcribe.py
from fastapi import APIRouter, UploadFile, BackgroundTasks
from fastapi.responses import StreamingResponse
from services.whisper.job_manager import (
    create_job,
    update_progress,
    add_segment,
    finalize_job,
    get_job,
    get_progress,
)
from services.whisper.transcriber_basic import transcribe_audio  
import uuid, os, asyncio, json

router = APIRouter()

# ---------------------------------------------------------
# POST /api/transcribe/ — start transcription job
# ---------------------------------------------------------
@router.post("/")
async def start_transcription(file: UploadFile, background_tasks: BackgroundTasks):
    """Start a background Whisper transcription job for uploaded audio/video."""
    job_id = str(uuid.uuid4())
    temp_dir = "temp"
    os.makedirs(temp_dir, exist_ok=True)
    file_path = os.path.join(temp_dir, file.filename)

    # Save uploaded file locally
    with open(file_path, "wb") as f:
        f.write(await file.read())

    print(f"New transcription job: {job_id} | File: {file.filename}", flush=True)

    # Create job record first
    create_job(job_id)

    # Start Whisper transcription in background
    background_tasks.add_task(transcribe_audio, file_path, job_id)

    return {"status": "started", "job_id": job_id}


# ---------------------------------------------------------
# GET /api/transcribe/stream/{job_id} — stream SSE updates
# ---------------------------------------------------------
@router.get("/stream/{job_id}")
async def stream_transcription_progress(job_id: str):
    """Stream live transcription progress and partial results via Server-Sent Events (SSE)."""
    async def event_generator():
        last_progress = -1
        last_count = 0

        while True:
            result = get_job(job_id)
            progress = get_progress(job_id)

            # Send new text segments as they arrive
            if result and len(result["segments"]) > last_count:
                new_segments = result["segments"][last_count:]
                for seg in new_segments:
                    yield f"event: segment\ndata: {json.dumps(seg)}\n\n"
                last_count = len(result["segments"])

            # Send progress updates
            if progress != last_progress:
                yield f"event: progress\ndata: {json.dumps({'percent': progress})}\n\n"
                last_progress = progress

            # Once job is done, send final transcript and close stream
            if result and result["status"] == "done":
                yield f"event: done\ndata: {json.dumps(result)}\n\n"
                print(f"Job {job_id} finished streaming.", flush=True)
                break

            await asyncio.sleep(0.5)

    return StreamingResponse(event_generator(), media_type="text/event-stream")
