from typing import Dict
from utils.logger import get_logger

# ---------------------------------------------------------
# Setup
# ---------------------------------------------------------
logger = get_logger(__name__)
active_jobs: Dict[str, dict] = {}

# ---------------------------------------------------------
# Create new job
# ---------------------------------------------------------
def create_job(job_id: str):
    """Initialize a new job record."""
    active_jobs[job_id] = {
        "status": "started",   # started | done | cancelled | error
        "progress": 0.0,
        "segments": [],
        "text": "",
    }
    logger.info(f"Created new job: {job_id}")


# ---------------------------------------------------------
# Update job progress
# ---------------------------------------------------------
def update_progress(job_id: str, percent: float):
    """Update job progress (0–100)."""
    job = active_jobs.get(job_id)
    if job and job["status"] == "started":
        old_progress = job["progress"]
        job["progress"] = percent
        if int(percent) % 10 == 0 and percent != old_progress:
            logger.info(f"Job {job_id} progress: {percent:.1f}%")
    else:
        logger.debug(f"Tried to update progress for inactive job: {job_id}")


# ---------------------------------------------------------
# Add transcription segment
# ---------------------------------------------------------
def add_segment(job_id: str, start: float, end: float, text: str):
    """Append a new segment as it’s transcribed."""
    job = active_jobs.get(job_id)
    if job and job["status"] == "started":
        job["segments"].append({
            "start": start,
            "end": end,
            "text": text,
        })
        logger.debug(f"🪶 Added segment [{start:.2f}s → {end:.2f}s] for job {job_id}")
    else:
        logger.warning(f"Skipped adding segment — job {job_id} not active.")


# ---------------------------------------------------------
# Finalize job
# ---------------------------------------------------------
def finalize_job(job_id: str):
    """Mark job as done and assemble final transcript."""
    job = active_jobs.get(job_id)
    if job:
        job["status"] = "done"
        job["text"] = " ".join(seg["text"] for seg in job["segments"])
        logger.info(f"Job {job_id} finalized with {len(job['segments'])} segments.")


# ---------------------------------------------------------
# Cancel job
# ---------------------------------------------------------
def cancel_job(job_id: str):
    """Cancel a running job."""
    job = active_jobs.get(job_id)
    if job and job["status"] == "started":
        job["status"] = "cancelled"
        logger.info(f"Job {job_id} cancelled by user.")
    else:
        logger.warning(f"Tried to cancel non-active job: {job_id}")


# ---------------------------------------------------------
# Get full job record
# ---------------------------------------------------------
def get_job(job_id: str):
    """Retrieve full job record."""
    job = active_jobs.get(job_id)
    if not job:
        logger.warning(f" get_job() called for unknown job_id: {job_id}")
    return job


# ---------------------------------------------------------
# Get progress only
# ---------------------------------------------------------
def get_progress(job_id: str):
    """Retrieve only progress."""
    job = active_jobs.get(job_id)
    progress = job["progress"] if job else 0.0
    logger.debug(f"get_progress({job_id}) → {progress:.1f}%")
    return progress
