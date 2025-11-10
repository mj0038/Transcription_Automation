# backend/workers/sse.py

"""
Simple in-memory job tracker for active background tasks.
Used by YouTube and Transcription routes to send live progress updates.
"""

# Stores all ongoing transcription jobs
# Structure:
# active_jobs = {
#   "job_id": {"status": "started", "progress": 0, "result": {...}}
# }
active_jobs = {}


def create_job(job_id: str):
    """Initialize a new job in memory."""
    active_jobs[job_id] = {"status": "started", "progress": 0}


def update_progress(job_id: str, percent: float):
    """Update job progress percentage."""
    if job_id in active_jobs:
        active_jobs[job_id]["progress"] = percent


def mark_done(job_id: str, result: dict):
    """Mark job as completed and store result."""
    if job_id in active_jobs:
        active_jobs[job_id]["status"] = "done"
        active_jobs[job_id]["progress"] = 100
        active_jobs[job_id]["result"] = result
