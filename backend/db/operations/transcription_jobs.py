from db.models_sql import TranscriptionJob, InputType
from datetime import datetime
import uuid

def create_transcription_job(db, session_id, input_type, source_name, file_type=None, duration=None, model="whisper-tiny"):
    """Logs a new transcription job."""
    job = TranscriptionJob(
        job_id=str(uuid.uuid4()),
        session_id=session_id,
        input_type=InputType[input_type],
        source_name=source_name,
        file_type=file_type,
        duration_sec=duration,
        model_name=model,
        created_at=datetime.utcnow()
    )
    db.add(job)
    db.commit()
    db.refresh(job)
    return job
